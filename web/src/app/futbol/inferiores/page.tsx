import type { Metadata } from 'next';
import Image from 'next/image';
import NewsCard from '@/components/NewsCard';
import FutbolTabs from '@/components/FutbolTabs';
import SocialLink from '@/components/SocialLink';
import { getNewsBySubcategory } from '@/lib/queries';
import styles from '../../sport.module.css';

export const metadata: Metadata = { title: 'Fútbol — Inferiores | Club Sportivo Balnearia' };
export const revalidate = 60;

export default async function InferioresPage() {
    const news = await getNewsBySubcategory('futbol', 'inferiores');

    return (
        <>
            <section className={styles.hero}>
                <div className="container">
                    <div className={styles.heroContent}>
                        <Image
                            src="/logo-inferiores.jpg"
                            alt="Escudo Fútbol Inferiores — Club Sportivo Balnearia"
                            width={90}
                            height={90}
                            className={styles.heroLogo}
                        />
                        <div className={styles.heroText}>
                            <h1 className={styles.heroTitle}>
                                Fútbol <span className={styles.heroAccent}>Inferiores</span>
                            </h1>
                            <p className={styles.heroDesc}>
                                Seguí a las divisiones juveniles e inferiores del club.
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
                        <h2 className="section-title">Inferiores</h2>
                    </div>
                    {!news?.length ? (
                        <div className={styles.emptyState}>
                            <div className={styles.emptyIcon}>⚽</div>
                            <h3>No hay noticias aún</h3>
                            <p>Las noticias de Inferiores aparecerán aquí.</p>
                        </div>
                    ) : (
                        <div className="grid-news">{news.map(n => <NewsCard key={n.id} news={n} />)}</div>
                    )}
                </div>
            </section>
            <section className={styles.instagramSection}>
                <div className="container">
                    <p className={styles.instagramTitle}>
                        ¡Enterate de las últimas novedades! Seguinos en el Instagram de Fútbol Inferiores
                    </p>
                    <SocialLink
                        platform="instagram"
                        url="https://www.instagram.com/csbinferiores"
                        size="lg"
                        showLabel
                    />
                </div>
            </section>
        </>
    );
}
