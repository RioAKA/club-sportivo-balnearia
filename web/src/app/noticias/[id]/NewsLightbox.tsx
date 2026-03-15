'use client';

import Image from 'next/image';
import { useEffect } from 'react';
import styles from './NewsLightbox.module.css';

type MediaType = 'image' | 'video' | 'youtube';

interface Props {
    src: string;
    type: MediaType;
    title: string;
    onClose: () => void;
}

export default function NewsLightbox({ src, type, title, onClose }: Props) {
    // Cerrar con Escape
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, [onClose]);

    // Bloquear scroll del body mientras el lightbox está abierto
    useEffect(() => {
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = prev; };
    }, []);

    return (
        <div
            className={styles.overlay}
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label={title}
        >
            <button
                className={styles.closeBtn}
                onClick={onClose}
                aria-label="Cerrar lightbox"
            >
                ✕
            </button>

            {/* Detener propagación para no cerrar al hacer click en el contenido */}
            <div className={styles.content} onClick={e => e.stopPropagation()}>
                {type === 'image' && (
                    <div className={styles.imageWrap}>
                        <Image
                            src={src}
                            alt={title}
                            fill
                            className={styles.image}
                            sizes="(max-width: 768px) 100vw, 90vw"
                            priority
                        />
                    </div>
                )}

                {type === 'youtube' && (
                    <iframe
                        src={src}
                        className={styles.iframe}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title={title}
                    />
                )}

                {type === 'video' && (
                    <video
                        src={src}
                        controls
                        autoPlay
                        className={styles.video}
                    />
                )}
            </div>
        </div>
    );
}
