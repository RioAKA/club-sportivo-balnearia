import type { Metadata } from 'next';
import Image from 'next/image';
import NewsCard from '@/components/NewsCard';
import SocialLink from '@/components/SocialLink';
import { getNewsBySportSlug } from '@/lib/queries';
import styles from '../sport.module.css';

export const metadata: Metadata = { title: 'Vóley | Club Sportivo Balnearia' };
export const revalidate = 60;

export default async function VoleyPage() {
    const news = await getNewsBySportSlug('voley');

    return (
        <>
            <section className={styles.hero}>
                <div className="container">
                    <div className={styles.heroContent}>
                        <Image
                            src="/logo-voley.jpg"
                            alt="Escudo Vóley Club Sportivo Balnearia"
                            width={90}
                            height={90}
                            className={styles.heroLogo}
                        />
                        <div className={styles.heroText}>
                            <h1 className={styles.heroTitle}>
                                Vóley <span className={styles.heroAccent}>Sportivo</span>
                            </h1>
                            <p className={styles.heroDesc}>
                                Seguí todas las noticias de vóley del Club Sportivo Balnearia.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
            <section className={`section ${styles.newsSection}`}>
                <div className="container">
                    <div className="section-header"><h2 className="section-title">Noticias — Vóley</h2></div>
                    {!news?.length ? (
                        <div className={styles.emptyState}><div className={styles.emptyIcon}>🏐</div><h3>No hay noticias aún</h3></div>
                    ) : (
                        <div className="grid-news">{news.map(n => <NewsCard key={n.id} news={n} />)}</div>
                    )}
                </div>
            </section>
            <section className={styles.instagramSection}>
                <div className="container">
                    <p className={styles.instagramTitle}>
                        ¡Enterate de las últimas novedades! Seguinos en el Instagram de Vóley
                    </p>
                    <SocialLink
                        platform="instagram"
                        url="https://www.instagram.com/voleytricobalnearia"
                        size="lg"
                        showLabel
                    />
                </div>
            </section>
        </>
    );
}
