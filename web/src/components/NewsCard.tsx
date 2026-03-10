import Link from 'next/link';
import type { News } from '@/lib/supabase';
import styles from './NewsCard.module.css';

const SPORT_LABELS: Record<string, { label: string; colorClass: string }> = {
    futbol: { label: 'Fútbol', colorClass: 'badge-futbol' },
    basquet: { label: 'Básquet', colorClass: 'badge-basquet' },
    voley: { label: 'Vóley', colorClass: 'badge-voley' },
    patin: { label: 'Patín', colorClass: 'badge-patin' },
    padel: { label: 'Pádel', colorClass: 'badge-padel' },
};

function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('es-AR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

interface Props {
    news: News;
    featured?: boolean;
    horizontal?: boolean;
}

export default function NewsCard({ news, featured = false, horizontal = false }: Props) {
    const sportInfo = news.sport?.slug ? SPORT_LABELS[news.sport.slug] : null;

    return (
        <Link href={`/noticias/${news.id}`} className={`${styles.card} ${featured ? styles.featured : ''} ${horizontal ? styles.horizontal : ''}`}>
            {/* Image */}
            <div className={styles.imageWrap}>
                {news.image_url ? (
                    <img src={news.image_url} alt={news.title} className={styles.image} />
                ) : (
                    <div className={styles.imagePlaceholder}>
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                            <rect x="3" y="3" width="18" height="18" rx="2" />
                            <circle cx="8.5" cy="8.5" r="1.5" />
                            <polyline points="21 15 16 10 5 21" />
                        </svg>
                    </div>
                )}
                {news.video_url && (
                    <div className={styles.videoIndicator}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                            <polygon points="5 3 19 12 5 21 5 3" />
                        </svg>
                    </div>
                )}
            </div>

            {/* Content */}
            <div className={styles.content}>
                <div className={styles.meta}>
                    {sportInfo && (
                        <span className={`badge ${sportInfo.colorClass}`}>{sportInfo.label}</span>
                    )}
                    <time className={styles.date}>{formatDate(news.created_at)}</time>
                </div>

                <h3 className={styles.title}>{news.title}</h3>

                {news.excerpt && !featured && (
                    <p className={styles.excerpt}>{news.excerpt}</p>
                )}
                {news.content && featured && (
                    <p className={styles.excerpt}>
                        {news.content.replace(/<[^>]+>/g, '').slice(0, 180)}...
                    </p>
                )}

                <div className={styles.readMore}>
                    <span>Leer más</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                    </svg>
                </div>
            </div>
        </Link>
    );
}
