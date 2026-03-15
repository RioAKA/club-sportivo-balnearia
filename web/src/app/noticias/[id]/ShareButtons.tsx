'use client';

import { useEffect, useState } from 'react';

export default function ShareButtons({ title }: { title: string }) {
    const [pageUrl, setPageUrl] = useState('');

    useEffect(() => {
        setPageUrl(window.location.href);
    }, []);

    return (
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-sm"
                style={{ background: '#1877F2', color: 'white', border: 'none' }}
            >
                Facebook
            </a>
            <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title + (pageUrl ? ' ' + pageUrl : ''))}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-sm"
                style={{ background: '#1DA1F2', color: 'white', border: 'none' }}
            >
                Twitter
            </a>
            <a
                href={`https://wa.me/?text=${encodeURIComponent(title + (pageUrl ? ' ' + pageUrl : ''))}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-sm"
                style={{ background: '#25D366', color: 'white', border: 'none' }}
            >
                WhatsApp
            </a>
        </div>
    );
}
