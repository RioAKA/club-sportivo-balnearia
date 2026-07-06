'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import styles from '../auth.module.css';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setLoading(true);
    const { error: err } = await supabase.auth.updateUser({
      password: password,
    });
    setLoading(false);

    if (err) {
      setError('Hubo un error al actualizar la contraseña. Intentá de nuevo.');
    } else {
      setMessage('Contraseña actualizada con éxito. Ya podés iniciar sesión.');
      setTimeout(() => {
        router.push('/auth/login');
      }, 3000);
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

        <h1 className={styles.authTitle}>Nueva contraseña</h1>
        <p className={styles.authSubtitle}>Ingresá tu nueva contraseña para recuperar el acceso a tu cuenta</p>

        <form className={styles.authForm} onSubmit={handleUpdatePassword}>
          {error && <div className={styles.errorMsg}>{error}</div>}
          {message && <div className={`${styles.errorMsg} ${styles.successMsg}`} style={{ color: 'green' }}>{message}</div>}
          <div className="form-group">
            <label className="form-label" htmlFor="new-password">Nueva contraseña</label>
            <input
              id="new-password"
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="confirm-password">Confirmar contraseña</label>
            <input
              id="confirm-password"
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
          </div>
          <button
            type="submit"
            className={`btn btn-primary btn-lg ${styles.authBtn}`}
            disabled={loading}
          >
            {loading ? 'Actualizando...' : 'Cambiar contraseña'}
          </button>
        </form>
      </div>
    </div>
  );
}
