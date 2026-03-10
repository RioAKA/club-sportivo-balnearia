'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import styles from '../auth.module.css';

export default function RegisterPage() {
    const router = useRouter();
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        if (password.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres.');
            return;
        }
        setLoading(true);
        const { data, error: err } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { username } },
        });
        if (err) {
            setError(err.message);
            setLoading(false);
            return;
        }
        // Create profile
        if (data.user) {
            await supabase.from('profiles').upsert({
                id: data.user.id,
                username,
                role: 'user',
            });
        }
        setLoading(false);
        setSuccess('¡Registro exitoso! Revisá tu email para confirmar tu cuenta.');
        setTimeout(() => router.push('/auth/login'), 3000);
    };

    const handleGoogle = async () => {
        await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: `${window.location.origin}/auth/callback` },
        });
    };

    const handleFacebook = async () => {
        await supabase.auth.signInWithOAuth({
            provider: 'facebook',
            options: { redirectTo: `${window.location.origin}/auth/callback` },
        });
    };

    return (
        <div className={styles.authPage}>
            <div className={styles.authCard}>
                {/* Logo */}
                <div className={styles.authLogoWrap}>
                    <div className={styles.authLogo}>
                        <div className={styles.authLogoIcon}>
                            <Image src="/escudo.jpg" alt="Club Sportivo Balnearia" width={48} height={48} style={{ borderRadius: '50%', objectFit: 'cover' }} />
                        </div>
                        <span className={styles.authLogoTitle}>Sportivo Balnearia</span>
                    </div>
                </div>

                <h1 className={styles.authTitle}>Crear cuenta</h1>
                <p className={styles.authSubtitle}>Unite al club y comentá las noticias</p>

                {/* Social */}
                <div className={styles.socialButtons}>
                    <button type="button" className={styles.socialBtn} onClick={handleGoogle} id="btn-google-register">
                        <svg width="20" height="20" viewBox="0 0 24 24">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                        </svg>
                        Registrarse con Google
                    </button>
                    <button type="button" className={`${styles.socialBtn} ${styles.socialBtnFacebook}`} onClick={handleFacebook} id="btn-facebook-register">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                        </svg>
                        Registrarse con Facebook
                    </button>
                </div>

                <div className={styles.authDivider}>o con tu email</div>

                <form className={styles.authForm} onSubmit={handleRegister}>
                    {error && <div className={styles.errorMsg}>{error}</div>}
                    {success && <div className={styles.successMsg}>{success}</div>}

                    <div className="form-group">
                        <label className="form-label" htmlFor="register-username">Nombre de usuario</label>
                        <input
                            id="register-username"
                            type="text"
                            className="form-input"
                            placeholder="Tu nombre"
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                            required
                            minLength={3}
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label" htmlFor="register-email">Email</label>
                        <input
                            id="register-email"
                            type="email"
                            className="form-input"
                            placeholder="tu@email.com"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                            autoComplete="email"
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label" htmlFor="register-password">Contraseña (mín. 6 caracteres)</label>
                        <input
                            id="register-password"
                            type="password"
                            className="form-input"
                            placeholder="••••••••"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                            minLength={6}
                            autoComplete="new-password"
                        />
                    </div>
                    <button
                        type="submit"
                        id="btn-register-submit"
                        className={`btn btn-accent btn-lg ${styles.authBtn}`}
                        disabled={loading}
                    >
                        {loading ? 'Registrando...' : 'Crear cuenta'}
                    </button>
                </form>

                <div className={styles.authFooter}>
                    ¿Ya tenés cuenta?{' '}
                    <Link href="/auth/login" className={styles.authFooterLink}>
                        Iniciá sesión
                    </Link>
                </div>
            </div>
        </div>
    );
}
