import type { Metadata } from 'next';
import { supabase } from '@/lib/supabase';
import type { News } from '@/lib/supabase';
import NewsCard from '@/components/NewsCard';
import Link from 'next/link';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Inicio — Club Sportivo Balnearia',
  description: 'Últimas noticias, resultados y novedades del Club Sportivo Balnearia.',
};

export const revalidate = 60;

async function getLatestNews(): Promise<News[]> {
  const { data } = await supabase
    .from('news')
    .select('*, sport:sports(*)')
    .eq('published', true)
    .order('created_at', { ascending: false })
    .limit(9);
  return data ?? [];
}

const SPORTS = [
  { slug: 'futbol', label: 'Fútbol', icon: '⚽', href: '/futbol', color: '#1d703e', bg: '#e8f5ee' },
  { slug: 'basquet', label: 'Básquet', icon: '🏀', href: '/basquet', color: '#c45e0a', bg: '#fdf0e5' },
  { slug: 'voley', label: 'Vóley', icon: '🏐', href: '/voley', color: '#1a5276', bg: '#e5eef8' },
  { slug: 'patin', label: 'Patín', icon: '⛸️', href: '/patin', color: '#6c3483', bg: '#f3eafb' },
  { slug: 'padel', label: 'Pádel', icon: '🎾', href: '/padel', color: '#1a6b3c', bg: '#e5f5ed' },
];

export default async function HomePage() {
  const allNews = await getLatestNews();
  const featured = allNews[0];
  const rest = allNews.slice(1);

  return (
    <>
      {/* HERO */}
      <section className={styles.hero}>
        <div className={styles.heroOverlay} />
        <div className="container">
          <div className={styles.heroContent}>
            <div className={styles.heroBadge}>Club Oficial</div>
            <h1 className={styles.heroTitle}>
              Club Sportivo
              <br />
              <span className={styles.heroAccent}>Balnearia</span>
            </h1>
            <p className={styles.heroDesc}>
              Tu club, tu pasión. Noticias, resultados y novedades de todas las disciplinas.
            </p>
            <div className={styles.heroCtas}>
              <Link href="#noticias" className="btn btn-primary btn-lg">Ver noticias</Link>
              <Link href="/auth/register" className="btn btn-accent btn-lg">Únete al club</Link>
            </div>
          </div>
        </div>

        {/* Sport pills */}
        <div className={styles.sportPills}>
          <div className="container">
            <div className={styles.pillsRow}>
              {SPORTS.map(s => (
                <Link key={s.slug} href={s.href} className={styles.pill}>
                  <span>{s.icon}</span>
                  <span>{s.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SPORTS GRID */}
      <section className={`section ${styles.sportsSection}`}>
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Disciplinas</h2>
          </div>
          <div className={styles.sportsGrid}>
            {SPORTS.map(s => (
              <Link key={s.slug} href={s.href} className={styles.sportCard} style={{ '--sport-color': s.color, '--sport-bg': s.bg } as React.CSSProperties}>
                <span className={styles.sportIcon}>{s.icon}</span>
                <span className={styles.sportLabel}>{s.label}</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={styles.sportArrow}>
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* LATEST NEWS */}
      <section id="noticias" className={`section ${styles.newsSection}`}>
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Últimas Noticias</h2>
            <Link href="/noticias" className="btn btn-outline btn-sm">Ver todas</Link>
          </div>

          {allNews.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>📰</div>
              <h3>Próximamente</h3>
              <p>Las noticias del club aparecerán aquí cuando sean publicadas.</p>
            </div>
          ) : (
            <>
              {/* Featured */}
              {featured && (
                <div className={styles.featuredWrap}>
                  <NewsCard news={featured} featured />
                </div>
              )}

              {/* Grid */}
              {rest.length > 0 && (
                <div className="grid-news mt-3">
                  {rest.map(n => <NewsCard key={n.id} news={n} />)}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
