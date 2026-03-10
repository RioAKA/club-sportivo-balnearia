import Link from 'next/link';
import Image from 'next/image';
import styles from './Footer.module.css';

export default function Footer() {
    const year = new Date().getFullYear();
    return (
        <footer className={styles.footer}>
            <div className="container">
                <div className={styles.grid}>
                    {/* Brand */}
                    <div className={styles.brand}>
                        <div className={styles.logoWrap}>
                            <Image
                                src="/escudo.jpg"
                                alt="Escudo Club Sportivo Balnearia"
                                width={48}
                                height={48}
                                style={{ borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary)' }}
                            />
                            <div>
                                <div className={styles.logoName}>Club Sportivo</div>
                                <div className={styles.logoCity}>Balnearia</div>
                            </div>
                        </div>
                        <p className={styles.desc}>
                            El club de todos, uniendo a la comunidad de Balnearia a través del deporte y la pasión.
                        </p>
                    </div>

                    {/* Deportes */}
                    <div className={styles.col}>
                        <h4 className={styles.colTitle}>Deportes</h4>
                        <ul className={styles.links}>
                            <li><Link href="/futbol">Fútbol</Link></li>
                            <li><Link href="/basquet">Básquet</Link></li>
                            <li><Link href="/voley">Vóley</Link></li>
                            <li><Link href="/patin">Patín</Link></li>
                            <li><Link href="/padel">Pádel</Link></li>
                        </ul>
                    </div>

                    {/* Club */}
                    <div className={styles.col}>
                        <h4 className={styles.colTitle}>Club</h4>
                        <ul className={styles.links}>
                            <li><Link href="/">Inicio</Link></li>
                            <li><Link href="/auth/login">Iniciar sesión</Link></li>
                            <li><Link href="/auth/register">Registrarse</Link></li>
                        </ul>
                    </div>
                </div>

                <div className={styles.bottom}>
                    <p>© {year} Club Sportivo Balnearia. Todos los derechos reservados.</p>
                    <p className={styles.credit}>Desarrollado con ❤️ para Balnearia</p>
                </div>
            </div>
        </footer>
    );
}
