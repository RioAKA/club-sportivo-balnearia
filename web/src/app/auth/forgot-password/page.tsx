'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import styles from '../auth.module.css';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });

    setLoading(false);
    if (err) {
      setError('Hubo un error al procesar tu solicitud. Intentá de nuevo.');
    } else {
      setMessage('Si el email existe en nuestro sistema, recibirás un correo para restablecer tu contraseña.');
    }
  };

  return (
    <div className={styles.authPage}>
      <div className={styles.authCard}>
        <div className={styles.authLogoWrap}>
          <div className={styles.authLogo}>
            <div className={styles.authLogoIcon}>
              <Image src="/escudo.jpg" alt="Club Sportivo Balnearia" width={48} height={48} style={{ borderRadius: '50%', objectFit: 'cover' }} />
            </div>
            <span className={styles.authLogoTitle}>Sportivo Balnearia</span>
          </div>
        </div>

        <h1 className={styles.authTitle}>Recuperar contraseña</h1>
        <p className={styles.authSubtitle}>Ingresá tu email y te enviaremos instrucciones para restablecer tu clave</p>

        <form className={styles.authForm} onSubmit={handleResetRequest}>
          {error && <div className={styles.errorMsg}>{error}</div>}
          {message && <div className={`${styles.errorMsg} ${styles.successMsg}`} style={{ color: 'green' }}>{message}</div>}
          <div className="form-group">
            <label className="form-label" htmlFor="forgot-email">Email</label>
            <input
              id="forgot-email"
              type="email"
              className="form-input"
              placeholder="tu@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          <button
            type="submit"
            className={`btn btn-primary btn-lg ${styles.authBtn}`}
            disabled={loading}
          >
            {loading ? 'Enviando...' : 'Enviar instrucciones'}
          </button>
        </form>

        <div className={styles.authFooter}>
          ¿Te acordaste?{' '}
          <Link href="/auth/login" className={styles.authFooterLink}>
            Volver al inicio de sesión
          </Link>
        </div>
      </div>
    </div>
  );
}
