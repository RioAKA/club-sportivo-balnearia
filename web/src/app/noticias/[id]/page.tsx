import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import CommentSection from './CommentSection';
import styles from './article.module.css';

export const revalidate = 60;

interface Props {
    params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    const { data: news } = await supabase.from('news').select('title, content').eq('id', id).single();
    if (!news) return { title: 'Noticia no encontrada' };
    return {
        title: news.title,
        description: news.content?.substring(0, 160) ?? '',
    };
}

export default async function ArticlePage({ params }: Props) {
    const { id } = await params;

    const { data: news } = await supabase
        .from('news')
        .select('*, sport:sports(*), author:profiles(*)')
        .eq('id', id)
        .eq('published', true)
        .single();

    if (!news) notFound();

    const sportSlug = news.sport?.slug ?? '';
    const sportLabel = news.sport?.name ?? 'General';
    const badgeClass = `badge badge-${sportSlug || 'primary'}` as string;

    const formatDate = (d: string) =>
        new Date(d).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    // Recent news sidebar
    const { data: related } = await supabase
        .from('news')
        .select('id, title, created_at, sport:sports(name, slug)')
        .eq('published', true)
        .neq('id', id)
        .order('created_at', { ascending: false })
        .limit(5);

    return (
        <div className={styles.articlePage}>
            {/* Hero */}
            <div className={styles.articleHero}>
                <div className="container">
                    <Link href={sportSlug ? `/${sportSlug}` : '/'} className={styles.backLink}>
                        ← Volver a {sportLabel}
                    </Link>
                    <div className={styles.articleMeta}>
                        {sportSlug && <span className={badgeClass}>{sportLabel}</span>}
                        <span className={styles.articleDate}>{formatDate(news.created_at)}</span>
                        {news.author && (
                            <span className={styles.articleDate}>
                                Por <strong>{(news.author as { username?: string }).username ?? 'Redacción'}</strong>
                            </span>
                        )}
                    </div>
                    <h1 className={styles.articleTitle}>{news.title}</h1>
                </div>
            </div>

            {/* Body */}
            <div className="container">
                <div className={styles.articleLayout}>
                    {/* Main content */}
                    <div className={styles.articleMain}>
                        {news.image_url && (
                            <div className={styles.articleImageWrap}>
                                <img src={news.image_url} alt={news.title} className={styles.articleImage} />
                            </div>
                        )}

                        {news.video_url && (
                            <div className={styles.articleVideoWrap}>
                                <video controls className={styles.articleVideo} src={news.video_url} />
                            </div>
                        )}

                        <div className={styles.articleBody}>
                            {news.content?.split('\n').map((p, i) =>
                                p.trim() ? <p key={i}>{p}</p> : null
                            )}
                        </div>

                        {/* Comments */}
                        <div style={{ marginTop: '2.5rem' }}>
                            <CommentSection newsId={news.id} />
                        </div>
                    </div>

                    {/* Sidebar */}
                    <aside className={styles.articleSidebar}>
                        {related && related.length > 0 && (
                            <div className={styles.sidebarBox}>
                                <div className={styles.sidebarTitle}>Más noticias</div>
                                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                                    {related.map(r => (
                                        <li key={r.id}>
                                            <Link
                                                href={`/noticias/${r.id}`}
                                                style={{
                                                    display: 'block',
                                                    fontSize: '0.9rem',
                                                    fontWeight: 600,
                                                    color: 'var(--text-primary)',
                                                    lineHeight: 1.35,
                                                    borderLeft: '3px solid var(--primary)',
                                                    paddingLeft: '0.75rem',
                                                    transition: 'color var(--transition-fast)',
                                                }}
                                            >
                                                {r.title}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <div className={styles.sidebarBox}>
                            <div className={styles.sidebarTitle}>Compartir</div>
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                <a
                                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn-sm"
                                    style={{ background: '#1877F2', color: 'white', border: 'none' }}
                                >
                                    Facebook
                                </a>
                                <a
                                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(news.title)}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn-sm"
                                    style={{ background: '#1DA1F2', color: 'white', border: 'none' }}
                                >
                                    Twitter
                                </a>
                                <a
                                    href={`https://wa.me/?text=${encodeURIComponent(news.title)}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn-sm"
                                    style={{ background: '#25D366', color: 'white', border: 'none' }}
                                >
                                    WhatsApp
                                </a>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}
