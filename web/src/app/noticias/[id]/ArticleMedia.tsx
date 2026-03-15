'use client';

import { useState } from 'react';
import NewsLightbox from './NewsLightbox';
import styles from './article.module.css';

type MediaType = 'image' | 'video' | 'youtube';

interface ActiveMedia {
    src: string;
    type: MediaType;
}

function getYouTubeId(url: string): string | null {
    const match = url.match(
        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/
    );
    return match ? match[1] : null;
}

interface Props {
    imageUrl?: string | null;
    videoUrl?: string | null;
    title: string;
}

export default function ArticleMedia({ imageUrl, videoUrl, title }: Props) {
    const [activeMedia, setActiveMedia] = useState<ActiveMedia | null>(null);

    const ytId = videoUrl ? getYouTubeId(videoUrl) : null;

    return (
        <>
            {/* IMAGEN — click abre lightbox */}
            {imageUrl && (
                <div
                    className={styles.articleImageWrap}
                    onClick={() => setActiveMedia({ src: imageUrl, type: 'image' })}
                    style={{ cursor: 'zoom-in' }}
                    role="button"
                    tabIndex={0}
                    aria-label="Ampliar imagen"
                    onKeyDown={e => e.key === 'Enter' && setActiveMedia({ src: imageUrl, type: 'image' })}
                >
                    <img src={imageUrl} alt={title} className={styles.articleImage} />
                    <div className={styles.expandHint}>⛶ Ampliar</div>
                </div>
            )}

            {/* VIDEO — iframe YouTube o <video> con botón de expandir */}
            {videoUrl && (
                <div className={styles.articleVideoWrap}>
                    <div className={styles.videoContainer}>
                        {ytId ? (
                            <iframe
                                src={`https://www.youtube.com/embed/${ytId}`}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                title={title}
                                style={{ width: '100%', aspectRatio: '16/9', border: 'none', display: 'block' }}
                            />
                        ) : (
                            <video controls className={styles.articleVideo} src={videoUrl} />
                        )}

                        {/* Botón expandir — no interfiere con los controles nativos */}
                        <button
                            className={styles.videoExpandBtn}
                            onClick={() => setActiveMedia({
                                src: ytId ? `https://www.youtube.com/embed/${ytId}?autoplay=1` : videoUrl,
                                type: ytId ? 'youtube' : 'video',
                            })}
                            aria-label="Ver en pantalla completa"
                        >
                            ⛶
                        </button>
                    </div>
                </div>
            )}

            {/* LIGHTBOX */}
            {activeMedia && (
                <NewsLightbox
                    src={activeMedia.src}
                    type={activeMedia.type}
                    title={title}
                    onClose={() => setActiveMedia(null)}
                />
            )}
        </>
    );
}
