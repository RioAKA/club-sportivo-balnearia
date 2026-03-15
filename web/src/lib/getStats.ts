import fs from 'fs';
import path from 'path';

export type TeamStat = {
  team_name: string;
  matches_played: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  gd: number;
  points: number;
};

export type PlayerStat = {
  nombre: string;
  posicion: string;
  goles: number;
  tarjetas_amarillas: number;
  tarjetas_rojas: number;
};

// { "Primera": TeamStat[], "Reserva": TeamStat[], ... }
export type CategoryStats = Record<string, TeamStat[]>;

// { "futbol": CategoryStats, "basquet": CategoryStats, ... }
export type DisciplineStatsMap = Record<string, CategoryStats>;

type StatsFile = {
  disciplinas: DisciplineStatsMap;
  player_stats: PlayerStat[];
};

function readStatsFile(): StatsFile {
  const filePath = path.join(process.cwd(), 'src', 'data', 'estadisticas.json');
  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(raw) as StatsFile;
}

/** Retorna las categorías de una disciplina por slug, o null si no existe. */
export function getDisciplineStats(slug: string): CategoryStats | null {
  const file = readStatsFile();
  return file.disciplinas[slug] ?? null;
}

/** Retorna el mapa completo de todas las disciplinas. */
export function getDisciplineStatsMap(): DisciplineStatsMap {
  return readStatsFile().disciplinas;
}

/** Retorna las estadísticas globales de jugadores. */
export function getPlayerStats(): PlayerStat[] {
  return readStatsFile().player_stats;
}
