// ============================================
// MundoBarrista — Mock Provider
// Proveedor local de datos estructurados de la Liga BetPlay
// ============================================

import {
  Match,
  LineupPlayer,
  MatchDetail,
  MatchEvent,
  TeamStats,
  ReclassificationItem,
  RelegationItem,
  StandingItem,
  Team,
} from '@/types';
import {
  ALL_MOCK_MATCHES,
  MOCK_MATCH_DETAIL_NACIONAL_MILLOS,
  MOCK_RECLASSIFICATION,
  MOCK_RELEGATION,
  MOCK_STANDINGS,
  MOCK_TEAMS,
  TEAMS_BY_ID,
  TEAMS_BY_SLUG,
} from '@/mocks/betplay-data';
import { IFootballDataService, MatchQueryOptions } from './types';

export class MockFootballProvider implements IFootballDataService {
  async getMatches(options?: MatchQueryOptions): Promise<Match[]> {
    let result = [...ALL_MOCK_MATCHES];

    if (options?.matchday !== undefined) {
      result = result.filter((m) => m.matchday === options.matchday);
    }

    if (options?.status) {
      result = result.filter((m) => m.status === options.status);
    }

    if (options?.phase) {
      result = result.filter((m) => m.phase === options.phase);
    }

    if (options?.season) {
      result = result.filter((m) => m.season === options.season);
    }

    return result;
  }

  async getMatchById(id: number): Promise<MatchDetail | null> {
    // Si es el partido estrella Nacional vs Millonarios
    if (id === 101) {
      return MOCK_MATCH_DETAIL_NACIONAL_MILLOS;
    }

    // Para cualquier otro partido, buscar el match base y construir un detalle sintético realista
    const baseMatch = ALL_MOCK_MATCHES.find((m) => m.id === id);
    if (!baseMatch) {
      return null;
    }

    return syntheticDetail(baseMatch);
  }

  async getStandings(
    _season?: number,
    _semester?: number
  ): Promise<StandingItem[]> {
    return MOCK_STANDINGS;
  }

  async getReclassification(_year?: number): Promise<ReclassificationItem[]> {
    return MOCK_RECLASSIFICATION;
  }

  async getRelegation(): Promise<RelegationItem[]> {
    return MOCK_RELEGATION;
  }

  async getTeams(): Promise<Team[]> {
    return MOCK_TEAMS;
  }

  async getTeamById(id: number): Promise<Team | null> {
    return TEAMS_BY_ID.get(id) || null;
  }

  async getTeamBySlug(slug: string): Promise<Team | null> {
    return TEAMS_BY_SLUG.get(slug) || null;
  }

  async getSquad(teamId: number): Promise<LineupPlayer[] | null> {
    // Solo hay plantel de prueba para los equipos del partido estrella
    const l = MOCK_MATCH_DETAIL_NACIONAL_MILLOS.lineups;
    const side = l && [l.home, l.away].find((x) => x.teamId === teamId);
    return side ? [...side.startingXI, ...side.substitutes] : null;
  }
}

// ----------------------------------------------------------
// Detalle sintético coherente para partidos sin datos a mano:
// los goles cuadran con el marcador, y un partido por jugar no
// trae eventos ni estadísticas (solo el historial).
// ----------------------------------------------------------
const NAMES = ['Rodríguez', 'Mosquera', 'Valencia', 'Hurtado', 'Palacios', 'Moreno', 'Castillo', 'Quiñones', 'Rentería', 'Murillo', 'Cuesta', 'Ibargüen'];

function syntheticDetail(match: Match): MatchDetail {
  const played = match.status === 'LIVE' || match.status === 'HALFTIME' || match.status === 'FINISHED';
  const now = match.status === 'FINISHED' ? 90 : match.minute ?? 45;
  const seed = match.id;
  const pick = (i: number) => NAMES[(seed * 7 + i * 5) % NAMES.length];
  const events: MatchEvent[] = [];
  if (played) {
    const goals = [
      ...Array.from({ length: match.homeScore }, () => match.homeTeam.id),
      ...Array.from({ length: match.awayScore }, () => match.awayTeam.id),
    ];
    const step = now / (goals.length + 1);
    goals.forEach((teamId, i) => {
      events.push({
        id: i + 1,
        matchId: match.id,
        teamId,
        minute: Math.max(1, Math.round(step * (i + 1) - ((seed + i) % 5))),
        type: 'GOAL',
        playerName: pick(i),
      });
    });
    if (now > 30) {
      events.push({ id: 90, matchId: match.id, teamId: match.awayTeam.id, minute: Math.min(now - 2, 31 + (seed % 9)), type: 'YELLOW_CARD', playerName: pick(9) });
    }
    events.sort((x, y) => x.minute - y.minute);
  }
  const stat = (h: number): TeamStats => ({
    possession: h, totalShots: Math.round(h / 5), shotsOnTarget: Math.round(h / 13), corners: Math.round(h / 12),
    fouls: 12, offsides: 1, yellowCards: 1, redCards: 0, passes: Math.round(h * 7.5), passAccuracy: 78 + (h % 6),
  });
  const hp = 46 + (seed % 9);
  return {
    match,
    events,
    stats: played ? { home: stat(hp), away: stat(100 - hp) } : undefined,
    headToHead: {
      summary: { totalMatches: 20, homeWins: 8, awayWins: 6, draws: 6 },
      recentMatches: [],
      homeForm: ['W', 'D', 'W', 'L', 'W'],
      awayForm: ['D', 'W', 'L', 'D', 'W'],
    },
  };
}
