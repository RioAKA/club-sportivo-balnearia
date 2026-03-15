'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import type { Profile, News, Sport } from '@/lib/supabase';
import styles from './admin.module.css';

type View = 'dashboard' | 'lista' | 'nueva' | 'editar';

export default function AdminPage() {
    const router = useRouter();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState<View>('dashboard');
    const [newsList, setNewsList] = useState<News[]>([]);
    const [sports, setSports] = useState<Sport[]>([]);
    const [stats, setStats] = useState({ total: 0, published: 0, drafts: 0, comments: 0 });
    const [editNews, setEditNews] = useState<News | null>(null);

    // Form state
    const [form, setForm] = useState({
        title: '', excerpt: '', content: '', sport_id: '', published: false, image_url: '', video_url: ''
    });
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState('');
    const [saving, setSaving] = useState(false);
    const [formMsg, setFormMsg] = useState({ type: '', text: '' });
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const init = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) { router.push('/auth/login'); return; }

            const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single();
            if (!p || p.role !== 'admin') { setLoading(false); return; }

            setProfile(p);
            await Promise.all([loadNews(), loadSports(), loadStats()]);
            setLoading(false);
        };
        init();
    }, []);

    const loadNews = async () => {
        const { data } = await supabase
            .from('news').select('*, sport:sports(*)')
            .order('created_at', { ascending: false });
        setNewsList((data as News[]) ?? []);
    };

    const loadSports = async () => {
        const { data } = await supabase.from('sports').select('*').order('name');
        setSports(data ?? []);
    };

    const loadStats = async () => {
        const [{ count: total }, { count: published }, { count: comments }] = await Promise.all([
            supabase.from('news').select('*', { count: 'exact', head: true }),
            supabase.from('news').select('*', { count: 'exact', head: true }).eq('published', true),
            supabase.from('comments').select('*', { count: 'exact', head: true }),
        ]);
        setStats({ total: total ?? 0, published: published ?? 0, drafts: (total ?? 0) - (published ?? 0), comments: comments ?? 0 });
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const uploadImage = async (file: File): Promise<string | null> => {
        const ext = file.name.split('.').pop();
        const path = `news/${Date.now()}.${ext}`;
        const { error } = await supabase.storage.from('media').upload(path, file);
        if (error) return null;
        const { data } = supabase.storage.from('media').getPublicUrl(path);
        return data.publicUrl;
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setFormMsg({ type: '', text: '' });

        let imageUrl = form.image_url;
        if (imageFile) {
            const url = await uploadImage(imageFile);
            if (url) imageUrl = url;
        }

        const selectedSport = form.sport_id ? sports.find(s => s.id === parseInt(form.sport_id)) : null;
        const payload = {
            title: form.title,
            excerpt: form.excerpt || null,
            content: form.content,
            sport_id: form.sport_id ? parseInt(form.sport_id) : null,
            categoria: selectedSport?.slug ?? null,
            subcategoria: selectedSport?.subcategory ?? null,
            published: form.published,
            image_url: imageUrl || null,
            video_url: form.video_url || null,
            author_id: profile?.id,
        };

        let err;
        if (editNews) {
            ({ error: err } = await supabase.from('news').update(payload).eq('id', editNews.id));
        } else {
            ({ error: err } = await supabase.from('news').insert(payload));
        }

        setSaving(false);
        if (err) {
            setFormMsg({ type: 'error', text: 'Error al guardar: ' + err.message });
        } else {
            setFormMsg({ type: 'success', text: editNews ? '¡Noticia actualizada!' : '¡Noticia creada con éxito!' });
            resetForm();
            await loadNews();
            await loadStats();
            setTimeout(() => setView('lista'), 1200);
        }
    };

    const resetForm = () => {
        setForm({ title: '', excerpt: '', content: '', sport_id: '', published: false, image_url: '', video_url: '' });
        setImageFile(null);
        setImagePreview('');
        setEditNews(null);
    };

    const handleEdit = (news: News) => {
        setEditNews(news);
        setForm({
            title: news.title,
            excerpt: news.excerpt ?? '',
            content: news.content ?? '',
            sport_id: news.sport_id?.toString() ?? '',
            published: news.published,
            image_url: news.image_url ?? '',
            video_url: news.video_url ?? '',
        });
        setImagePreview(news.image_url ?? '');
        setView('editar');
    };

    const handleDelete = async (id: string) => {
        if (!confirm('¿Eliminar esta noticia? Esta acción no se puede deshacer.')) return;
        await supabase.from('news').delete().eq('id', id);
        await loadNews();
        await loadStats();
    };

    const handleTogglePublish = async (news: News) => {
        await supabase.from('news').update({ published: !news.published }).eq('id', news.id);
        await loadNews();
        await loadStats();
    };

    const formatDate = (d: string) =>
        new Date(d).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' });

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
                <div className="spinner" />
            </div>
        );
    }

    if (!profile || profile.role !== 'admin') {
        return (
            <div className={styles.adminPage}>
                <div className={styles.accessDenied}>
                    <div className={styles.accessIcon}>🔒</div>
                    <h2>Acceso restringido</h2>
                    <p>Solo los administradores autorizados pueden acceder a este panel.</p>
                    <Link href="/" className="btn btn-primary">Volver al inicio</Link>
                </div>
            </div>
        );
    }

    const FormView = () => (
        <div className={styles.panel}>
            <div className={styles.panelHeader}>
                <span className={styles.panelTitle}>{editNews ? 'Editar noticia' : 'Nueva noticia'}</span>
                <button className="btn btn-outline btn-sm" onClick={() => { resetForm(); setView('lista'); }}>
                    ← Cancelar
                </button>
            </div>
            <form className={styles.newsForm} style={{ padding: '1.5rem' }} onSubmit={handleSave}>
                {formMsg.text && (
                    <div className={formMsg.type === 'error' ? 'alert alert-error' : 'alert alert-success'}>
                        {formMsg.text}
                    </div>
                )}

                <div className="form-group">
                    <label className="form-label" htmlFor="admin-title">Título *</label>
                    <input id="admin-title" type="text" className="form-input" required value={form.title}
                        onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Título de la noticia" />
                </div>

                <div className={styles.formRow}>
                    <div className="form-group">
                        <label className="form-label" htmlFor="admin-sport">Disciplina</label>
                        <select id="admin-sport" className="form-input" value={form.sport_id}
                            onChange={e => setForm(f => ({ ...f, sport_id: e.target.value }))}>
                            <option value="">— General —</option>
                            {sports.map(s => <option key={s.id} value={s.id}>{s.name} {s.subcategory ? `/ ${s.subcategory}` : ''}</option>)}
                        </select>
                    </div>
                    <div className="form-group" style={{ justifyContent: 'center' }}>
                        <label className="form-label">Estado</label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', marginTop: '0.4rem' }}>
                            <input type="checkbox" checked={form.published} onChange={e => setForm(f => ({ ...f, published: e.target.checked }))} />
                            <span style={{ fontSize: '0.9rem' }}>Publicado</span>
                        </label>
                    </div>
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="admin-excerpt">Resumen (opcional)</label>
                    <textarea id="admin-excerpt" className="form-input" rows={2} value={form.excerpt}
                        onChange={e => setForm(f => ({ ...f, excerpt: e.target.value }))}
                        placeholder="Breve descripción que aparece en las tarjetas de noticias (máx. 200 caracteres)"
                        maxLength={200} />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="admin-content">Contenido</label>
                    <textarea id="admin-content" className="form-input" rows={10} value={form.content}
                        onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                        placeholder="Escribí el contenido de la noticia..." />
                </div>

                {/* Image Upload */}
                <div className="form-group">
                    <label className="form-label">Imagen</label>
                    <div className={styles.uploadArea} onClick={() => fileInputRef.current?.click()}>
                        <div className={styles.uploadIcon}>🖼️</div>
                        <div className={styles.uploadText}>
                            {imageFile ? imageFile.name : 'Hacé click para subir una imagen'}
                        </div>
                        <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }}
                            id="admin-image-file" onChange={handleImageChange} />
                    </div>
                    {imagePreview && <img src={imagePreview} alt="Preview" className={styles.previewImg} />}
                    <input id="admin-image-url" type="url" className="form-input" style={{ marginTop: '0.5rem' }}
                        placeholder="O pegá una URL de imagen" value={form.image_url}
                        onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))} />
                </div>

                {/* Video URL */}
                <div className="form-group">
                    <label className="form-label" htmlFor="admin-video-url">URL de video (opcional)</label>
                    <input id="admin-video-url" type="url" className="form-input" value={form.video_url}
                        onChange={e => setForm(f => ({ ...f, video_url: e.target.value }))}
                        placeholder="https://... (mp4, YouTube embed, etc.)" />
                </div>

                <button type="submit" id="btn-save-news" className="btn btn-accent btn-lg" disabled={saving}>
                    {saving ? 'Guardando...' : editNews ? 'Actualizar noticia' : 'Publicar noticia'}
                </button>
            </form>
        </div>
    );

    return (
        <div className={styles.adminPage}>
            {/* Admin Header */}
            <div className={styles.adminHeader}>
                <div className="container">
                    <div className={styles.adminHeaderContent}>
                        <div className={styles.adminTitle}>
                            <div className={styles.adminIcon}>⚙️</div>
                            <div className={styles.adminTitleText}>
                                <h1>Panel Administrador</h1>
                                <p>Club Sportivo Balnearia — CMS</p>
                            </div>
                        </div>
                        <Link href="/" className="btn btn-ghost btn-sm">← Ver sitio</Link>
                    </div>
                </div>
            </div>

            {/* Body */}
            <div className={styles.adminBody}>
                {/* Sidebar */}
                <aside className={styles.adminSidebar}>
                    <div className={styles.sidebarGroup}>
                        <div className={styles.sidebarLabel}>Menú</div>
                        {([
                            { id: 'dashboard', label: 'Dashboard', icon: '📊' },
                            { id: 'lista', label: 'Noticias', icon: '📰' },
                            { id: 'nueva', label: 'Nueva noticia', icon: '✏️' },
                        ] as { id: View; label: string; icon: string }[]).map(item => (
                            <button key={item.id} className={`${styles.sidebarBtn} ${view === item.id || (view === 'editar' && item.id === 'lista') ? styles.active : ''}`}
                                onClick={() => { resetForm(); setView(item.id); setFormMsg({ type: '', text: '' }); }}>
                                <span>{item.icon}</span> {item.label}
                            </button>
                        ))}
                    </div>
                </aside>

                {/* Content */}
                <main className={styles.adminContent}>
                    {/* DASHBOARD */}
                    {view === 'dashboard' && (
                        <div>
                            <h2 style={{ marginBottom: '1.5rem', fontFamily: 'Barlow Condensed', fontSize: '1.5rem', textTransform: 'uppercase' }}>
                                Dashboard
                            </h2>
                            <div className={styles.statsRow}>
                                <div className={styles.statCard}>
                                    <div className={styles.statNum}>{stats.total}</div>
                                    <div className={styles.statLabel}>Total noticias</div>
                                </div>
                                <div className={`${styles.statCard} ${styles.accent}`}>
                                    <div className={styles.statNum}>{stats.published}</div>
                                    <div className={styles.statLabel}>Publicadas</div>
                                </div>
                                <div className={`${styles.statCard} ${styles.secondary}`}>
                                    <div className={styles.statNum}>{stats.drafts}</div>
                                    <div className={styles.statLabel}>Borradores</div>
                                </div>
                                <div className={styles.statCard}>
                                    <div className={styles.statNum}>{stats.comments}</div>
                                    <div className={styles.statLabel}>Comentarios</div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                                <button className="btn btn-accent" onClick={() => setView('nueva')}>
                                    ✏️ Crear nueva noticia
                                </button>
                                <button className="btn btn-outline" onClick={() => setView('lista')}>
                                    📰 Ver todas las noticias
                                </button>
                            </div>
                        </div>
                    )}

                    {/* NEWS LIST */}
                    {view === 'lista' && (
                        <div className={styles.panel}>
                            <div className={styles.panelHeader}>
                                <span className={styles.panelTitle}>Noticias ({newsList.length})</span>
                                <button className="btn btn-accent btn-sm" onClick={() => setView('nueva')}>
                                    + Nueva noticia
                                </button>
                            </div>
                            <div style={{ overflowX: 'auto' }}>
                                <table className={styles.newsTable}>
                                    <thead>
                                        <tr>
                                            <th>Título</th>
                                            <th>Deporte</th>
                                            <th>Estado</th>
                                            <th>Fecha</th>
                                            <th>Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {newsList.length === 0 ? (
                                            <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>No hay noticias todavía</td></tr>
                                        ) : (
                                            newsList.map(n => (
                                                <tr key={n.id}>
                                                    <td>
                                                        <div className={styles.newsTableTitle}>{n.title}</div>
                                                    </td>
                                                    <td>{n.sport ? <span className={`badge badge-${n.sport.slug}`}>{n.sport.name}</span> : '—'}</td>
                                                    <td>
                                                        <span className={`badge ${n.published ? 'badge-primary' : 'badge-outline'}`}>
                                                            {n.published ? 'Publicada' : 'Borrador'}
                                                        </span>
                                                    </td>
                                                    <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{formatDate(n.created_at)}</td>
                                                    <td>
                                                        <div className={styles.actionBtns}>
                                                            <Link href={`/noticias/${n.id}`} target="_blank" className={`${styles.actionBtn} ${styles.editBtn}`}>Ver</Link>
                                                            <button className={`${styles.actionBtn} ${styles.editBtn}`} onClick={() => handleEdit(n)}>Editar</button>
                                                            <button className={`${styles.actionBtn} ${styles.toggleBtn}`} onClick={() => handleTogglePublish(n)}>
                                                                {n.published ? 'Ocultar' : 'Publicar'}
                                                            </button>
                                                            <button className={`${styles.actionBtn} ${styles.deleteBtn}`} onClick={() => handleDelete(n.id)}>Eliminar</button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* NEW / EDIT FORM */}
                    {(view === 'nueva' || view === 'editar') && <FormView />}
                </main>
            </div>
        </div>
    );
}
