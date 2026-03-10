'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import type { Comment, Profile } from '@/lib/supabase';
import styles from './article.module.css';

interface Props {
    newsId: string;
}

export default function CommentSection({ newsId }: Props) {
    const [comments, setComments] = useState<(Comment & { user: Profile | null })[]>([]);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [fetching, setFetching] = useState(true);

    useEffect(() => {
        const init = async () => {
            // Get current user
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
                setProfile(data);
            }
            // Fetch comments
            await fetchComments();
            setFetching(false);
        };
        init();
    }, [newsId]);

    const fetchComments = async () => {
        const { data } = await supabase
            .from('comments')
            .select('*, user:profiles(*)')
            .eq('news_id', newsId)
            .order('created_at', { ascending: true });
        setComments((data as (Comment & { user: Profile | null })[]) ?? []);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim() || !profile) return;
        setError('');
        setLoading(true);

        const { error: err } = await supabase.from('comments').insert({
            news_id: newsId,
            user_id: profile.id,
            content: text.trim(),
        });

        setLoading(false);
        if (err) {
            setError('No se pudo publicar el comentario. Intentá de nuevo.');
        } else {
            setText('');
            await fetchComments();
        }
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('es-AR', {
            day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    return (
        <div className={styles.commentsSection}>
            <h3 className={styles.commentsTitle}>
                Comentarios{' '}
                <span className={styles.commentCount}>({comments.length})</span>
            </h3>

            {/* Form or login prompt */}
            {profile ? (
                <form className={styles.commentForm} onSubmit={handleSubmit}>
                    <div className={styles.commentFormTitle}>Dejá tu comentario</div>
                    {error && <p style={{ color: 'var(--accent)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>{error}</p>}
                    <textarea
                        id="comment-input"
                        className={styles.commentTextarea}
                        placeholder="Escribí tu comentario..."
                        value={text}
                        onChange={e => setText(e.target.value)}
                        required
                        maxLength={1000}
                    />
                    <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            Como: <strong>{profile.username ?? 'Anónimo'}</strong>
                        </span>
                        <button
                            type="submit"
                            id="btn-submit-comment"
                            className="btn btn-primary btn-sm"
                            disabled={loading || !text.trim()}
                        >
                            {loading ? 'Publicando...' : 'Publicar comentario'}
                        </button>
                    </div>
                </form>
            ) : (
                <div className={styles.commentLoginPrompt}>
                    <p>Iniciá sesión para participar con tus comentarios</p>
                    <div className={styles.commentLoginBtns}>
                        <Link href="/auth/login" className="btn btn-primary btn-sm">Iniciar sesión</Link>
                        <Link href="/auth/register" className="btn btn-accent btn-sm">Registrarse</Link>
                    </div>
                </div>
            )}

            {/* Comment list */}
            {fetching ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                    Cargando comentarios...
                </div>
            ) : comments.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                    <p>Sé el primero en comentar 💬</p>
                </div>
            ) : (
                <div className={styles.commentList}>
                    {comments.map(c => (
                        <div key={c.id} className={styles.commentItem}>
                            <div className={styles.commentHeader}>
                                <div className={styles.commentAvatar}>
                                    {c.user?.username?.[0]?.toUpperCase() ?? '?'}
                                </div>
                                <span className={styles.commentAuthor}>{c.user?.username ?? 'Usuario'}</span>
                                <span className={styles.commentDate}>{formatDate(c.created_at)}</span>
                            </div>
                            <p className={styles.commentContent}>{c.content}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
