import type { Metadata } from 'next';
import { getDisciplineStatsMap } from '@/lib/getStats';
import StatsTable from '@/components/StatsTable/StatsTable';
import styles from '@/app/disciplinas/[slug]/disciplinas.module.css';

export const dynamic = 'force-static';

export const metadata: Metadata = {
    title: 'Estadísticas | Club Sportivo Balnearia',
    description: 'Tablas de posiciones de todas las disciplinas del Club Sportivo Balnearia.',
};

const DISCIPLINE_LABELS: Record<string, string> = {
    'futbol': 'Fútbol',
    'futbol-femenino': 'Fútbol Femenino',
    'futbol-inferiores': 'Fútbol Inferiores',
    'basquet': 'Básquet',
    'voley': 'Vóley',
    'patin': 'Patín',
    'padel': 'Pádel',
};

export default function EstadisticasPage() {
    const statsMap = getDisciplineStatsMap();
    const disciplines = Object.entries(statsMap);

    return (
        <>
            <section className={styles.hero}>
                <div className="container">
                    <div className={styles.heroContent}>
                        <span className={styles.heroIcon}>📊</span>
                        <div className={styles.heroText}>
                            <h1 className={styles.heroTitle}>
                                Estadísticas <span className={styles.heroAccent}>Sportivo</span>
                            </h1>
                            <p className={styles.heroDesc}>
                                Tablas de posiciones de todas las disciplinas del Club.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className={styles.statsSection}>
                <div className="container">
                    {disciplines.length === 0 ? (
                        <div className={styles.emptyState}>
                            <p>No hay estadísticas disponibles.</p>
                        </div>
                    ) : (
                        disciplines.map(([slug, categoryStats]) => {
                            const label = DISCIPLINE_LABELS[slug] ?? slug;
                            return (
                                <div key={slug} style={{ marginBottom: '3rem' }}>
                                    <h2 style={{
                                        fontFamily: "'Barlow Condensed', sans-serif",
                                        fontSize: '1.8rem',
                                        fontWeight: 800,
                                        textTransform: 'uppercase',
                                        color: '#D91C2A',
                                        marginBottom: '1rem',
                                        borderBottom: '1px solid #2E2E2E',
                                        paddingBottom: '0.5rem',
                                    }}>
                                        {label}
                                    </h2>
                                    <div className={styles.statsList}>
                                        {Object.entries(categoryStats).map(([nombreCategoria, data]) => (
                                            <StatsTable
                                                key={nombreCategoria}
                                                nombreCategoria={nombreCategoria}
                                                data={data}
                                            />
                                        ))}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </section>
        </>
    );
}
