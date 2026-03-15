'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/lib/supabase';
import styles from './Navbar.module.css';

const SPORTS_LINKS = [
    {
        label: 'Fútbol',
        href: '/futbol',
        submenu: [
            { label: 'Primera y Reserva', href: '/futbol/primera-reserva' },
            { label: 'Femenino', href: '/futbol/femenino' },
            { label: 'Inferiores', href: '/futbol/inferiores' },
        ],
    },
    { label: 'Básquet', href: '/basquet' },
    { label: 'Vóley', href: '/voley' },
    { label: 'Patín', href: '/patin' },
    { label: 'Pádel', href: '/padel' },
];

export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [futbolOpen, setFutbolOpen] = useState(false);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const pathname = usePathname();
    const router = useRouter();
    const userMenuRef = useRef<HTMLDivElement>(null);
    const futbolRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchProfile = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
                setProfile(data);
            }
        };
        fetchProfile();

        const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
            if (session?.user) {
                supabase.from('profiles').select('*').eq('id', session.user.id).single()
                    .then(({ data }) => setProfile(data));
            } else {
                setProfile(null);
            }
        });
        return () => listener.subscription.unsubscribe();
    }, []);

    useEffect(() => {
        setMenuOpen(false);
        setFutbolOpen(false);
        setUserMenuOpen(false);
    }, [pathname]);

    // Close dropdowns on outside click
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setUserMenuOpen(false);
            if (futbolRef.current && !futbolRef.current.contains(e.target as Node)) setFutbolOpen(false);
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push('/');
    };

    return (
        <header className={styles.header}>
            <nav className={styles.nav}>
                <div className="container">
                    <div className={styles.navInner}>
                        {/* Logo */}
                        <Link href="/" className={styles.logo}>
                            <div className={styles.logoIcon}>
                                <Image
                                    src="/escudo.jpg"
                                    alt="Escudo Club Sportivo Balnearia"
                                    width={40}
                                    height={40}
                                    style={{ borderRadius: '50%', objectFit: 'cover' }}
                                    priority
                                />
                            </div>
                            <div className={styles.logoText}>
                                <span className={styles.logoTitle}>Sportivo</span>
                                <span className={styles.logoSub}>Balnearia</span>
                            </div>
                        </Link>

                        {/* Desktop Nav */}
                        <ul className={styles.navLinks}>
                            <li>
                                <Link href="/" className={`${styles.navLink} ${pathname === '/' ? styles.active : ''}`}>
                                    Inicio
                                </Link>
                            </li>
                            {SPORTS_LINKS.map((sport) =>
                                sport.submenu ? (
                                    <li key={sport.href} ref={futbolRef} className={styles.dropdown}>
                                        <button
                                            className={`${styles.navLink} ${styles.dropdownToggle} ${pathname.startsWith(sport.href) ? styles.active : ''}`}
                                            onClick={() => setFutbolOpen(v => !v)}
                                            aria-expanded={futbolOpen}
                                        >
                                            {sport.label}
                                            <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" style={{ transition: 'transform 0.2s', transform: futbolOpen ? 'rotate(180deg)' : 'none' }}>
                                                <path d="M2 4l4 4 4-4" />
                                            </svg>
                                        </button>
                                        {futbolOpen && (
                                            <ul className={styles.dropdownMenu}>
                                                <li>
                                                    <Link href={sport.href} className={styles.dropdownItem}>Todas las noticias</Link>
                                                </li>
                                                {sport.submenu.map(sub => (
                                                    <li key={sub.href}>
                                                        <Link href={sub.href} className={styles.dropdownItem}>{sub.label}</Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </li>
                                ) : (
                                    <li key={sport.href}>
                                        <Link href={sport.href} className={`${styles.navLink} ${pathname.startsWith(sport.href) ? styles.active : ''}`}>
                                            {sport.label}
                                        </Link>
                                    </li>
                                )
                            )}
                            <li>
                                <Link href="/estadisticas" className={`${styles.navLink} ${pathname === '/estadisticas' ? styles.active : ''}`}>
                                    Estadísticas
                                </Link>
                            </li>
                            <li>
                                <Link href="/contacto" className={`${styles.navLink} ${pathname === '/contacto' ? styles.active : ''}`}>
                                    Contacto
                                </Link>
                            </li>
                        </ul>

                        {/* Auth */}
                        <div className={styles.authSection}>
                            {profile ? (
                                <div className={styles.userMenu} ref={userMenuRef}>
                                    <button className={styles.userBtn} onClick={() => setUserMenuOpen(v => !v)}>
                                        <span className={styles.userAvatar}>{profile.username?.[0]?.toUpperCase() ?? '?'}</span>
                                        <span className={styles.userName}>{profile.username ?? 'Mi cuenta'}</span>
                                    </button>
                                    {userMenuOpen && (
                                        <div className={styles.userDropdown}>
                                            {profile.role === 'admin' && (
                                                <Link href="/admin" className={styles.userDropdownItem}>
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
                                                    Panel Admin
                                                </Link>
                                            )}
                                            <button onClick={handleSignOut} className={`${styles.userDropdownItem} ${styles.signOut}`}>
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" /></svg>
                                                Cerrar sesión
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className={styles.authButtons}>
                                    <Link href="/auth/login" className="btn btn-ghost btn-sm">Iniciar sesión</Link>
                                    <Link href="/auth/register" className="btn btn-accent btn-sm">Registrarse</Link>
                                </div>
                            )}
                        </div>

                        {/* Mobile Hamburger */}
                        <button className={styles.hamburger} onClick={() => setMenuOpen(v => !v)} aria-label="Menú">
                            <span className={`${styles.bar} ${menuOpen ? styles.open : ''}`} />
                            <span className={`${styles.bar} ${menuOpen ? styles.open : ''}`} />
                            <span className={`${styles.bar} ${menuOpen ? styles.open : ''}`} />
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                {menuOpen && (
                    <div className={styles.mobileMenu}>
                        <div className="container">
                            <Link href="/" className={styles.mobileLink}>Inicio</Link>
                            <div className={styles.mobileSport}>
                                <span className={styles.mobileLink} onClick={() => setFutbolOpen(v => !v)}>
                                    Fútbol ▾
                                </span>
                                {futbolOpen && (
                                    <div className={styles.mobileSub}>
                                        <Link href="/futbol" className={styles.mobileSubLink}>Todas</Link>
                                        <Link href="/futbol/primera-reserva" className={styles.mobileSubLink}>Primera y Reserva</Link>
                                        <Link href="/futbol/femenino" className={styles.mobileSubLink}>Femenino</Link>
                                        <Link href="/futbol/inferiores" className={styles.mobileSubLink}>Inferiores</Link>
                                    </div>
                                )}
                            </div>
                            <Link href="/basquet" className={styles.mobileLink}>Básquet</Link>
                            <Link href="/voley" className={styles.mobileLink}>Vóley</Link>
                            <Link href="/patin" className={styles.mobileLink}>Patín</Link>
                            <Link href="/padel" className={styles.mobileLink}>Pádel</Link>
                            <Link href="/estadisticas" className={styles.mobileLink}>Estadísticas</Link>
                            <Link href="/contacto" className={styles.mobileLink}>Contacto</Link>
                            <div className={styles.mobileDivider} />
                            {profile ? (
                                <>
                                    {profile.role === 'admin' && <Link href="/admin" className={styles.mobileLink}>Panel Admin</Link>}
                                    <button onClick={handleSignOut} className={`${styles.mobileLink} ${styles.mobileBtn}`}>Cerrar sesión</button>
                                </>
                            ) : (
                                <>
                                    <Link href="/auth/login" className={styles.mobileLink}>Iniciar sesión</Link>
                                    <Link href="/auth/register" className={`btn btn-accent ${styles.mobileAuthBtn}`}>Registrarse</Link>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </nav>
        </header>
    );
}
