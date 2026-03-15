import type { Metadata } from 'next';
import NewsCard from '@/components/NewsCard';
import FutbolTabs from '@/components/FutbolTabs';
import SocialLink from '@/components/SocialLink';
import { getNewsBySportSlug } from '@/lib/queries';
import styles from '../sport.module.css';

export const metadata: Metadata = {
    title: 'Fútbol',
    description: 'Noticias y novedades de Fútbol del Club Sportivo Balnearia: Primera, Reserva, Femenino e Inferiores.',
};
export const revalidate = 60;

export default async function FutbolPage() {
    const allNews = await getNewsBySportSlug('futbol');
    return (
        <>
            <section className={styles.hero}>
                <div className="container">
                    <div className={styles.heroContent}>
                        <span className={styles.heroIcon}>⚽</span>
                        <div className={styles.heroText}>
                            <h1 className={styles.heroTitle}>
                                Fútbol <span className={styles.heroAccent}>Sportivo</span>
                            </h1>
                            <p className={styles.heroDesc}>
                                Seguí toda la actualidad de Primera y Reserva, Femenino e Inferiores.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className={styles.tabsSection}>
                <div className="container"><FutbolTabs /></div>
            </section>

            <section className={`section ${styles.newsSection}`}>
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">Noticias — Fútbol</h2>
                    </div>
                    {allNews.length === 0 ? (
                        <div className={styles.emptyState}>
                            <div className={styles.emptyIcon}>⚽</div>
                            <h3>No hay noticias aún</h3>
                            <p>Las noticias de fútbol aparecerán aquí cuando sean publicadas.</p>
                        </div>
                    ) : (
                        <div className="grid-news">
                            {allNews.map(n => <NewsCard key={n.id} news={n} />)}
                        </div>
                    )}
                </div>
            </section>
            <section className={styles.instagramSection}>
                <div className="container">
                    <p className={styles.instagramTitle}>
                        ¡Enterate de las últimas novedades! Seguinos en el Instagram de Fútbol
                    </p>
                    <SocialLink
                        platform="instagram"
                        url="https://www.instagram.com/clubsportivobalnearia"
                        size="lg"
                        showLabel
                    />
                </div>
            </section>
        </>
    );
}
