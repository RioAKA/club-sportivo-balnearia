import type { Metadata } from 'next';
import Image from 'next/image';
import NewsCard from '@/components/NewsCard';
import SocialLink from '@/components/SocialLink';
import { getNewsBySportSlug } from '@/lib/queries';
import styles from '../sport.module.css';

export const metadata: Metadata = { title: 'Pádel | Club Sportivo Balnearia' };
export const revalidate = 60;

export default async function PadelPage() {
    const news = await getNewsBySportSlug('padel');

    return (
        <>
            <section className={styles.hero}>
                <div className="container">
                    <div className={styles.heroContent}>
                        <Image
                            src="/logo-padel.jpg"
                            alt="Escudo Pádel Club Sportivo Balnearia"
                            width={90}
                            height={90}
                            className={styles.heroLogo}
                        />
                        <div className={styles.heroText}>
                            <h1 className={styles.heroTitle}>
                                Pádel <span className={styles.heroAccent}>Sportivo</span>
                            </h1>
                            <p className={styles.heroDesc}>
                                Seguí todo lo que pasa en las canchas de pádel del club.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
            <section className={`section ${styles.newsSection}`}>
                <div className="container">
                    <div className="section-header"><h2 className="section-title">Noticias — Pádel</h2></div>
                    {!news?.length ? (
                        <div className={styles.emptyState}><div className={styles.emptyIcon}>🎾</div><h3>No hay noticias aún</h3></div>
                    ) : (
                        <div className="grid-news">{news.map(n => <NewsCard key={n.id} news={n} />)}</div>
                    )}
                </div>
            </section>
            <section className={styles.instagramSection}>
                <div className="container">
                    <p className={styles.instagramTitle}>
                        ¡Enterate de las últimas novedades! Seguinos en el Instagram de Pádel
                    </p>
                    <SocialLink
                        platform="instagram"
                        url="https://www.instagram.com/padel.club.sp"
                        size="lg"
                        showLabel
                    />
                </div>
            </section>
        </>
    );
}
