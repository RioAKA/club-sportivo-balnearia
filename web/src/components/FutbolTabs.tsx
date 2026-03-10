'use client';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

const TABS = [
    { label: 'Todas', href: '/futbol' },
    { label: 'Primera y Reserva', href: '/futbol/primera-reserva' },
    { label: 'Femenino', href: '/futbol/femenino' },
    { label: 'Inferiores', href: '/futbol/inferiores' },
];

export default function FutbolTabs() {
    const pathname = usePathname();

    return (
        <nav className="tabs-nav" aria-label="Categorías de Fútbol">
            {TABS.map(tab => (
                <Link
                    key={tab.href}
                    href={tab.href}
                    className={`tab-btn ${pathname === tab.href ? 'active' : ''}`}
                >
                    {tab.label}
                </Link>
            ))}
        </nav>
    );
}
