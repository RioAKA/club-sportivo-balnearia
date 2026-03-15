import type { Metadata } from 'next';
import Image from 'next/image';
import NewsCard from '@/components/NewsCard';
import FutbolTabs from '@/components/FutbolTabs';
import SocialLink from '@/components/SocialLink';
import { getNewsBySubcategory } from '@/lib/queries';
import styles from '../../sport.module.css';

export const metadata: Metadata = { title: 'Fútbol — Femenino | Club Sportivo Balnearia' };
export const revalidate = 60;

export default async function FemeninoPage() {
    const news = await getNewsBySubcategory('futbol', 'femenino');

    return (
        <>
            <section className={styles.hero}>
                <div className="container">
                    <div className={styles.heroContent}>
                        <Image
                            src="/logo-femenino.jpg"
                            alt="Escudo Fútbol Femenino — Club Sportivo Balnearia"
                            width={90}
                            height={90}
                            className={styles.heroLogo}
                        />
                        <div className={styles.heroText}>
                            <h1 className={styles.heroTitle}>
                                Fútbol <span className={styles.heroAccent}>Femenino</span>
                            </h1>
                            <p className={styles.heroDesc}>
                                Las noticias del equipo femenino del Club Sportivo Balnearia.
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
                        <h2 className="section-title">Fútbol Femenino</h2>
                    </div>
                    {!news?.length ? (
                        <div className={styles.emptyState}>
                            <div className={styles.emptyIcon}>⚽</div>
                            <h3>No hay noticias aún</h3>
                            <p>Las noticias de Fútbol Femenino aparecerán aquí.</p>
                        </div>
                    ) : (
                        <div className="grid-news">{news.map(n => <NewsCard key={n.id} news={n} />)}</div>
                    )}
                </div>
            </section>
            <section className={styles.instagramSection}>
                <div className="container">
                    <p className={styles.instagramTitle}>
                        ¡Enterate de las últimas novedades! Seguinos en el Instagram de Fútbol Femenino
                    </p>
                    <SocialLink
                        platform="instagram"
                        url="https://www.instagram.com/femeninocsb"
                        size="lg"
                        showLabel
                    />
                </div>
            </section>
        </>
    );
}
