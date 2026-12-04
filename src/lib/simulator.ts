import type { Match, RelegationItem, StandingItem, Team } from '@/types/football';

/** Resultado elegido para un partido: marcador exacto. */
export type Pick = { h: number; a: number };
export type Picks = Record<number, Pick>;

export const QUALIFY = 8;
export const RELEGATED = 2;

/** Partidos que todavía se pueden simular: todo lo que no ha terminado. */
export function pendingMatches(matches: Match[]) {
  return matches
    .filter((m) => m.phase === 'TODOS_CONTRA_TODOS' && m.status !== 'FINISHED' && m.status !== 'CANCELLED')
    .sort((a, b) => a.matchday - b.matchday || a.dateTime.localeCompare(b.dateTime));
}

/** En vivo: la tabla actual ya cuenta ese partido con el marcador del momento. */
export const isLiveMatch = (m: Match) => m.status === 'LIVE' || m.status === 'HALFTIME';

const pts = (gf: number, ga: number) => (gf > ga ? 3 : gf === ga ? 1 : 0);

export const outcome = (p: Pick) => (p.h > p.a ? 'H' : p.h < p.a ? 'A' : 'D');

/** Marcador por defecto al tocar Local / Empate / Visitante. */
export const DEFAULT_PICK = { H: { h: 1, a: 0 }, D: { h: 1, a: 1 }, A: { h: 0, a: 1 } } as const;

export interface ProjectedRow {
  team: Team;
  position: number;
  before: number;
  played: number;
  points: number;
  gd: number;
  gf: number;
  added: number;
  /** Seguro entre los 8 pase lo que pase en los partidos sin simular */
  clinched: boolean;
  /** Ya no puede llegar a los 8 */
  out: boolean;
}

const cmp = (a: { points: number; gd: number; gf: number; team: Team }, b: typeof a) =>
  b.points - a.points || b.gd - a.gd || b.gf - a.gf || a.team.name.localeCompare(b.team.name, 'es');

/**
 * Tabla de posiciones proyectada: la actual más los resultados simulados.
 * Desempate: puntos, diferencia de gol, goles a favor.
 */
export function projectStandings(standings: StandingItem[], pending: Match[], picks: Picks): ProjectedRow[] {
  const before = new Map(standings.map((s) => [s.team.id, s.position]));
  const rows = new Map(
    standings.map((s) => [s.team.id, { team: s.team, played: s.played, points: s.points, gd: s.goalDifference, gf: s.goalsFor, added: 0, left: 0, provisional: 0 }]),
  );
  for (const m of pending) {
    const h = rows.get(m.homeTeam.id);
    const a = rows.get(m.awayTeam.id);
    if (!h || !a) continue;
    const p = picks[m.id];
    const live = isLiveMatch(m);
    if (!p) {
      h.left++;
      a.left++;
      if (live) {
        // puntos del marcador actual: todavía pueden perderse
        h.provisional += pts(m.homeScore, m.awayScore);
        a.provisional += pts(m.awayScore, m.homeScore);
      }
      continue;
    }
    if (live) {
      // se quita el marcador actual y se pone el elegido (el partido ya estaba contado como jugado)
      h.points -= pts(m.homeScore, m.awayScore);
      a.points -= pts(m.awayScore, m.homeScore);
      h.gf -= m.homeScore;
      a.gf -= m.awayScore;
      h.gd -= m.homeScore - m.awayScore;
      a.gd -= m.awayScore - m.homeScore;
    } else {
      h.played++;
      a.played++;
    }
    h.gf += p.h;
    a.gf += p.a;
    h.gd += p.h - p.a;
    a.gd += p.a - p.h;
    const o = outcome(p);
    const hp = o === 'H' ? 3 : o === 'D' ? 1 : 0;
    const ap = o === 'A' ? 3 : o === 'D' ? 1 : 0;
    h.points += hp;
    a.points += ap;
    h.added += hp;
    a.added += ap;
  }
  const list = Array.from(rows.values()).sort(cmp);

  // Cálculo seguro (sin contar desempates): con lo que falta sin simular, ¿puede cambiar su suerte?
  return list.map((r, i) => {
    const max = (x: typeof r) => x.points + 3 * x.left;
    const canReach = list.filter((o) => o !== r && max(o) >= r.points - r.provisional).length; // rivales que podrían igualarlo o pasarlo
    const alwaysAbove = list.filter((o) => o !== r && o.points > max(r)).length; // rivales que ya lo superan pase lo que pase
    return {
      team: r.team,
      position: i + 1,
      before: before.get(r.team.id) ?? i + 1,
      played: r.played,
      points: r.points,
      gd: r.gd,
      gf: r.gf,
      added: r.added,
      clinched: canReach < QUALIFY,
      out: alwaysAbove >= QUALIFY,
    };
  });
}

export interface ProjectedRelegation {
  team: Team;
  position: number;
  before: number;
  points: number;
  played: number;
  average: number;
  added: number;
}

/** Promedio del descenso proyectado: suma los puntos y partidos simulados de cada club. */
export function projectRelegation(relegation: RelegationItem[], pending: Match[], picks: Picks): ProjectedRelegation[] {
  const before = new Map(
    [...relegation].sort((a, b) => b.average - a.average).map((r, i) => [r.team.id, i + 1]),
  );
  const rows = new Map(relegation.map((r) => [r.team.id, { team: r.team, points: r.totalPoints, played: r.totalPlayed, added: 0 }]));
  for (const m of pending) {
    const p = picks[m.id];
    if (!p) continue;
    const h = rows.get(m.homeTeam.id);
    const a = rows.get(m.awayTeam.id);
    if (!h || !a) continue;
    const o = outcome(p);
    const hp = o === 'H' ? 3 : o === 'D' ? 1 : 0;
    const ap = o === 'A' ? 3 : o === 'D' ? 1 : 0;
    if (isLiveMatch(m)) {
      h.points -= pts(m.homeScore, m.awayScore);
      a.points -= pts(m.awayScore, m.homeScore);
    } else {
      h.played++;
      a.played++;
    }
    h.points += hp;
    h.added += hp;
    a.points += ap;
    a.added += ap;
  }
  return Array.from(rows.values())
    .map((r) => ({ ...r, average: r.played ? r.points / r.played : 0 }))
    .sort((a, b) => b.average - a.average || a.team.name.localeCompare(b.team.name, 'es'))
    .map((r, i) => ({ ...r, position: i + 1, before: before.get(r.team.id) ?? i + 1 }));
}

/** Marcador al azar, con algo de ventaja de local (para "llenar al azar"). */
export function randomPick(): Pick {
  const goals = () => {
    const x = Math.random();
    return x < 0.3 ? 0 : x < 0.65 ? 1 : x < 0.87 ? 2 : x < 0.97 ? 3 : 4;
  };
  const h = goals();
  const a = Math.random() < 0.15 ? Math.max(0, goals() - 1) : goals();
  return { h: Math.random() < 0.12 ? h + 1 : h, a };
}
