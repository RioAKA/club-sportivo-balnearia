import type { Metadata } from 'next';
import Image from 'next/image';
import NewsCard from '@/components/NewsCard';
import SocialLink from '@/components/SocialLink';
import { getNewsBySportSlug } from '@/lib/queries';
import styles from '../sport.module.css';

export const metadata: Metadata = { title: 'Patín | Club Sportivo Balnearia' };
export const revalidate = 60;

export default async function PatinPage() {
    const news = await getNewsBySportSlug('patin');

    return (
        <>
            <section className={styles.hero}>
                <div className="container">
                    <div className={styles.heroContent}>
                        <Image
                            src="/logo-patin.jpg"
                            alt="Escudo Patín Club Sportivo Balnearia"
                            width={90}
                            height={90}
                            className={styles.heroLogo}
                        />
                        <div className={styles.heroText}>
                            <h1 className={styles.heroTitle}>
                                Patín <span className={styles.heroAccent}>Sportivo</span>
                            </h1>
                            <p className={styles.heroDesc}>
                                Todas las noticias de patín artístico y sobre ruedas del club.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
            <section className={`section ${styles.newsSection}`}>
                <div className="container">
                    <div className="section-header"><h2 className="section-title">Noticias — Patín</h2></div>
                    {!news?.length ? (
                        <div className={styles.emptyState}><div className={styles.emptyIcon}>⛸️</div><h3>No hay noticias aún</h3></div>
                    ) : (
                        <div className="grid-news">{news.map(n => <NewsCard key={n.id} news={n} />)}</div>
                    )}
                </div>
            </section>
            <section className={styles.instagramSection}>
                <div className="container">
                    <p className={styles.instagramTitle}>
                        ¡Enterate de las últimas novedades! Seguinos en el Instagram de Patín
                    </p>
                    <SocialLink
                        platform="instagram"
                        url="https://www.instagram.com/patincsb"
                        size="lg"
                        showLabel
                    />
                </div>
            </section>
        </>
    );
}
