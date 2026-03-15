import type { TeamStat } from '@/lib/getStats';
import styles from './StatsTable.module.css';

interface StatsTableProps {
    nombreCategoria: string;
    data: TeamStat[];
}

export default function StatsTable({ nombreCategoria, data }: StatsTableProps) {
    return (
        <div className={styles.panel}>
            <div className={styles.header}>
                <h3 className={styles.categoryTitle}>{nombreCategoria}</h3>
            </div>
            <div className={styles.tableWrap}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th className={styles.thCenter}>Pos</th>
                            <th>Equipo</th>
                            <th className={styles.thCenter} title="Partidos Jugados">PJ</th>
                            <th className={styles.thCenter} title="Ganados">G</th>
                            <th className={styles.thCenter} title="Empatados">E</th>
                            <th className={styles.thCenter} title="Perdidos">P</th>
                            <th className={styles.thCenter} title="Goles a Favor">GF</th>
                            <th className={styles.thCenter} title="Goles en Contra">GC</th>
                            <th className={styles.thCenter} title="Diferencia de Gol">DG</th>
                            <th className={styles.thCenter} title="Puntos">Pts</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((team, i) => (
                            <tr
                                key={team.team_name}
                                className={i === 0 ? styles.rowLeader : ''}
                            >
                                <td className={styles.tdCenter}>
                                    <span
                                        className={`${styles.badge} ${
                                            i === 0 ? styles.gold :
                                            i === 1 ? styles.silver :
                                            i === 2 ? styles.bronze :
                                            styles.normal
                                        }`}
                                    >
                                        {i + 1}
                                    </span>
                                </td>
                                <td className={styles.tdBold}>{team.team_name}</td>
                                <td className={styles.tdCenter}>{team.matches_played}</td>
                                <td className={styles.tdCenter}>{team.wins}</td>
                                <td className={styles.tdCenter}>{team.draws}</td>
                                <td className={styles.tdCenter}>{team.losses}</td>
                                <td className={styles.tdCenter}>{team.goals_for}</td>
                                <td className={styles.tdCenter}>{team.goals_against}</td>
                                <td
                                    className={`${styles.tdCenter} ${
                                        team.gd > 0 ? styles.gdPos :
                                        team.gd < 0 ? styles.gdNeg : ''
                                    }`}
                                >
                                    {team.gd > 0 ? `+${team.gd}` : team.gd}
                                </td>
                                <td className={`${styles.tdCenter} ${styles.pts}`}>
                                    {team.points}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
