import type { Metadata } from 'next';
import SocialLink from '@/components/SocialLink';
import styles from './contacto.module.css';

export const metadata: Metadata = {
    title: 'Contacto | Club Sportivo Balnearia',
    description: 'Ponete en contacto con el Club Sportivo Balnearia. Encontrá nuestras redes sociales, teléfono y dirección.',
};

export default function ContactoPage() {
    return (
        <main className={styles.page}>
            {/* Hero */}
            <section className={styles.hero}>
                <div className={styles.heroContent}>
                    <span className={styles.heroEyebrow}>Club Sportivo Balnearia</span>
                    <h1 className={styles.heroTitle}>Contacto</h1>
                    <p className={styles.heroSubtitle}>
                        Escribinos, seguinos en redes o pasate por el club. ¡Te esperamos!
                    </p>
                </div>
            </section>

            <div className="container">
                <div className={styles.grid}>

                    {/* ── Columna izquierda: info del club ── */}
                    <aside className={styles.sidebar}>

                        {/* Dirección */}
                        <div className={styles.infoCard}>
                            <div className={styles.infoIcon}>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/>
                                    <circle cx="12" cy="10" r="3"/>
                                </svg>
                            </div>
                            <div>
                                <h3 className={styles.infoLabel}>Dirección</h3>
                                <p className={styles.infoText}>Balnearia, Córdoba, Argentina</p>
                            </div>
                        </div>

                        {/* Email */}
                        <div className={styles.infoCard}>
                            <div className={styles.infoIcon}>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                                    <polyline points="22,6 12,13 2,6"/>
                                </svg>
                            </div>
                            <div>
                                <h3 className={styles.infoLabel}>Correo electrónico</h3>
                                <a href="mailto:clubsportivobalneariaoficial@gmail.com" className={styles.infoLink}>
                                    clubsportivobalneariaoficial@gmail.com
                                </a>
                            </div>
                        </div>

                        {/* Horarios */}
                        <div className={styles.infoCard}>
                            <div className={styles.infoIcon}>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <circle cx="12" cy="12" r="10"/>
                                    <polyline points="12 6 12 12 16 14"/>
                                </svg>
                            </div>
                            <div>
                                <h3 className={styles.infoLabel}>Horario de atención</h3>
                                <p className={styles.infoText}>Lunes a viernes: 9:00 – 21:00</p>
                                <p className={styles.infoText}>Sábados: 9:00 – 13:00</p>
                            </div>
                        </div>

                    </aside>

                    {/* ── Columna derecha: redes + formulario ── */}
                    <section className={styles.main}>

                        {/* Redes sociales */}
                        <div className={styles.socialSection}>
                            <h2 className={styles.sectionTitle}>Seguinos en redes</h2>
                            <div className={styles.socialGrid}>
                                <SocialLink
                                    platform="whatsapp"
                                    url="https://wa.me/543563412642"
                                    size="lg"
                                    showLabel
                                />
                                <SocialLink
                                    platform="facebook"
                                    url="https://www.facebook.com/clubsportivobalneariaoficial"
                                    size="lg"
                                    showLabel
                                />
                                <SocialLink
                                    platform="instagram"
                                    url="https://www.instagram.com/clubsportivobalnearia"
                                    size="lg"
                                    showLabel
                                />
                                <SocialLink
                                    platform="email"
                                    url="mailto:clubsportivobalneariaoficial@gmail.com"
                                    size="lg"
                                    label="Escribinos"
                                    showLabel
                                />
                            </div>
                        </div>

                        {/* Formulario de contacto */}
                        <div className={styles.formCard}>
                            <h2 className={styles.sectionTitle}>Mandanos un mensaje</h2>
                            <form
                                className={styles.form}
                                action={`mailto:clubsportivobalneariaoficial@gmail.com`}
                                method="get"
                                encType="text/plain"
                            >
                                <div className={styles.formRow}>
                                    <div className="form-group">
                                        <label className="form-label" htmlFor="contact-name">Nombre</label>
                                        <input
                                            id="contact-name"
                                            name="subject"
                                            type="text"
                                            className="form-input"
                                            placeholder="Tu nombre completo"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label" htmlFor="contact-email">Email</label>
                                        <input
                                            id="contact-email"
                                            name="email"
                                            type="email"
                                            className="form-input"
                                            placeholder="tu@email.com"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label" htmlFor="contact-message">Mensaje</label>
                                    <textarea
                                        id="contact-message"
                                        name="body"
                                        className="form-input"
                                        rows={5}
                                        placeholder="¿En qué podemos ayudarte?"
                                        required
                                    />
                                </div>
                                <button type="submit" className="btn btn-accent btn-lg">
                                    Enviar mensaje
                                </button>
                            </form>
                        </div>

                    </section>
                </div>
            </div>
        </main>
    );
}
