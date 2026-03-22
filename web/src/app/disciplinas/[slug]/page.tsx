import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDisciplineStats } from '@/lib/getStats';
import StatsTable from '@/components/StatsTable/StatsTable';
import styles from './disciplinas.module.css';

interface DisciplineConfig {
    name: string;
    icon: string;
    desc: string;
}

const DISCIPLINE_CONFIG: Record<string, DisciplineConfig> = {
    'futbol': {
        name: 'Fútbol',
        icon: '⚽',
        desc: 'Tabla de posiciones de Primera y Reserva del Fútbol Sportivo.',
    },
    'futbol-femenino': {
        name: 'Fútbol Femenino',
        icon: '⚽',
        desc: 'Tabla de posiciones del Fútbol Femenino del Club.',
    },
    'futbol-inferiores': {
        name: 'Fútbol Inferiores',
        icon: '⚽',
        desc: 'Tabla de posiciones de las categorías Inferiores.',
    },
    'basquet': {
        name: 'Básquet',
        icon: '🏀',
        desc: 'Tabla de posiciones del Básquet Sportivo Balnearia.',
    },
    'voley': {
        name: 'Vóley',
        icon: '🏐',
        desc: 'Tabla de posiciones del Vóley Sportivo Balnearia.',
    },
    'patin': {
        name: 'Patín',
        icon: '⛸️',
        desc: 'Tabla de posiciones del Patín Sportivo Balnearia.',
    },
    'padel': {
        name: 'Pádel',
        icon: '🎾',
        desc: 'Tabla de posiciones del Pádel Sportivo Balnearia.',
    },
};

interface Props {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const config = DISCIPLINE_CONFIG[slug];
    const name = config?.name ?? slug;
    return {
        title: `Estadísticas ${name} | Club Sportivo Balnearia`,
        description: `Tabla de posiciones de ${name} del Club Sportivo Balnearia.`,
    };
}

export default async function DisciplinasPage({ params }: Props) {
    const { slug } = await params;

    const config = DISCIPLINE_CONFIG[slug];
    const categoryStats = getDisciplineStats(slug);

    if (!categoryStats && !config) notFound();

    const name = config?.name ?? slug;
    const icon = config?.icon ?? '📊';
    const desc = config?.desc ?? `Estadísticas de ${name}.`;

    return (
        <>
            <section className={styles.hero}>
                <div className="container">
                    <div className={styles.heroContent}>
                        <span className={styles.heroIcon}>{icon}</span>
                        <div className={styles.heroText}>
                            <h1 className={styles.heroTitle}>
                                {name} <span className={styles.heroAccent}>Sportivo</span>
                            </h1>
                            <p className={styles.heroDesc}>{desc}</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className={styles.statsSection}>
                <div className="container">
                    <div className={styles.statsList}>
                        {categoryStats ? (
                            Object.entries(categoryStats).map(([nombreCategoria, data]) => (
                                <StatsTable
                                    key={nombreCategoria}
                                    nombreCategoria={nombreCategoria}
                                    data={data}
                                />
                            ))
                        ) : (
                            <div className={styles.emptyState}>
                                <p>No hay estadísticas disponibles para esta disciplina.</p>
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </>
    );
}
