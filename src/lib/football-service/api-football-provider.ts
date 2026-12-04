// ============================================
// MundoBarrista — API-Football Provider
// Adaptador completo para API-Football v3 (Liga BetPlay: ID 239)
// Enriquecido con contexto geográfico y colores del FPC
// ============================================

import {
  EventType,
  LineupPlayer,
  Match,
  MatchDetail,
  MatchEvent,
  MatchLineup,
  MatchStats,
  ReclassificationItem,
  RelegationItem,
  StandingItem,
  Team,
  TeamStats,
} from '@/types';
import { MOCK_TEAMS } from '@/mocks/betplay-data';
import { IFootballDataService, MatchQueryOptions } from './types';
import { MockFootballProvider } from './mock-provider';

interface ApiFootballTeamResponse {
  team: {
    id: number;
    name: string;
    code?: string;
    logo?: string;
    founded?: number;
  };
  venue: {
    id: number;
    name: string;
    city: string;
    capacity?: number;
  };
}

interface ApiFootballFixture {
  fixture: {
    id: number;
    referee?: string | null;
    timezone: string;
    date: string;
    status: {
      long: string;
      short: string;
      elapsed?: number | null;
    };
    venue: {
      id: number | null;
      name: string | null;
      city: string | null;
    };
  };
  league: {
    id: number;
    name: string;
    country: string;
    season: number;
    round: string;
  };
  teams: {
    home: {
      id: number;
      name: string;
      logo?: string;
      winner?: boolean | null;
    };
    away: {
      id: number;
      name: string;
      logo?: string;
      winner?: boolean | null;
    };
  };
  goals: {
    home: number | null;
    away: number | null;
  };
  events?: ApiFootballEvent[];
  lineups?: ApiFootballLineup[];
  statistics?: ApiFootballTeamStatistics[];
}

interface ApiFootballEvent {
  time: { elapsed: number; extra?: number | null };
  team: { id: number; name: string };
  player: { id?: number | null; name: string | null };
  assist: { id?: number | null; name: string | null };
  type: string;
  detail: string;
}

interface ApiFootballLineup {
  team: { id: number; name: string; logo?: string };
  coach: { id?: number; name: string };
  formation: string;
  startXI: Array<{
    player: { id: number; name: string; number: number; pos: string; grid?: string | null };
  }>;
  substitutes: Array<{
    player: { id: number; name: string; number: number; pos: string };
  }>;
}

interface ApiFootballTeamStatistics {
  team: { id: number; name: string };
  statistics: Array<{ type: string; value: string | number | null }>;
}

interface ApiFootballStandingRow {
  rank: number;
  team: { id: number; name: string; logo?: string };
  points: number;
  goalsDiff: number;
  form?: string | null;
  all: {
    played: number;
    win: number;
    draw: number;
    lose: number;
    goals: { for: number; against: number };
  };
}

interface ApiFootballStandingResponse {
  league: {
    standings: ApiFootballStandingRow[][];
  };
}

/**
 * Busca metadata local colombiana (altitud, colores, siglas, estadio)
 * haciendo matching flexible por nombre del club.
 */
function findLocalTeamMetadata(remoteName: string): Team | undefined {
  const normalized = remoteName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  return MOCK_TEAMS.find((t) => {
    const localNorm = t.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    return (
      localNorm.includes(normalized) ||
      normalized.includes(localNorm) ||
      normalized.includes(t.slug.replace(/-/g, ' '))
    );
  });
}

export class ApiFootballProvider implements IFootballDataService {
  private apiKey: string;
  private apiHost: string;
  private leagueId: number;
  private fallbackProvider: MockFootballProvider;

  constructor() {
    this.apiKey = process.env.API_FOOTBALL_KEY || '';
    this.apiHost = process.env.API_FOOTBALL_HOST || 'v3.football.api-sports.io';
    this.leagueId = Number(process.env.API_FOOTBALL_LEAGUE_ID) || 239; // Liga BetPlay Dimayor
    this.fallbackProvider = new MockFootballProvider();
  }

  public isConfigured(): boolean {
    return (
      Boolean(this.apiKey) &&
      this.apiKey !== 'your_api_football_key_here' &&
      this.apiKey.trim().length > 10
    );
  }

  private async fetchApi<T>(
    endpoint: string,
    params: Record<string, string> = {}
  ): Promise<T | null> {
    if (!this.isConfigured()) {
      console.warn(
        '[ApiFootballProvider] API_FOOTBALL_KEY no configurada o es placeholder. Usando fallback mock.'
      );
      return null;
    }

    const url = new URL(`https://${this.apiHost}/${endpoint}`);
    Object.entries(params).forEach(([key, val]) => url.searchParams.append(key, val));

    try {
      const response = await fetch(url.toString(), {
        headers: {
          'x-rapidapi-key': this.apiKey,
          'x-apisports-key': this.apiKey,
          'x-rapidapi-host': this.apiHost,
        },
        cache: 'no-store', // El caché lo controla Redis en FootballService
      });

      if (!response.ok) {
        console.error(
          `[ApiFootballProvider] Error HTTP ${response.status}: ${response.statusText}`
        );
        return null;
      }

      const json = await response.json();
      if (json.errors && Object.keys(json.errors).length > 0) {
        console.error('[ApiFootballProvider] Error de API:', json.errors);
        return null;
      }

      return json.response as T;
    } catch (error) {
      console.error('[ApiFootballProvider] Excepción al consultar API-Football:', error);
      return null;
    }
  }

  private enrichTeam(
    remoteId: number,
    remoteName: string,
    remoteLogo?: string,
    venueName?: string | null,
    venueCity?: string | null
  ): Team {
    const local = findLocalTeamMetadata(remoteName);

    return {
      id: remoteId,
      name: local?.name ?? remoteName,
      shortName: local?.shortName ?? remoteName.substring(0, 3).toUpperCase(),
      slug: local?.slug ?? remoteName.toLowerCase().replace(/\s+/g, '-'),
      city: local?.city ?? venueCity ?? 'Colombia',
      stadium: local?.stadium ?? venueName ?? 'Estadio Oficial',
      stadiumCapacity: local?.stadiumCapacity,
      altitude: local?.altitude ?? 1000,
      founded: local?.founded,
      primaryColor: local?.primaryColor ?? '#10B981',
      secondaryColor: local?.secondaryColor ?? '#FFFFFF',
      logoUrl: remoteLogo ?? local?.logoUrl,
    };
  }

  private mapFixtureToMatch(f: ApiFootballFixture): Match {
    const homeTeam = this.enrichTeam(
      f.teams.home.id,
      f.teams.home.name,
      f.teams.home.logo,
      f.fixture.venue.name,
      f.fixture.venue.city
    );
    const awayTeam = this.enrichTeam(
      f.teams.away.id,
      f.teams.away.name,
      f.teams.away.logo
    );

    const roundLower = (f.league.round || '').toLowerCase();
    const phase = roundLower.includes('final')
      ? 'FINAL'
      : roundLower.includes('quad') || roundLower.includes('group')
      ? 'CUADRANGULARES'
      : 'TODOS_CONTRA_TODOS';

    return {
      id: f.fixture.id,
      season: f.league.season,
      phase,
      matchday: parseInt(f.league.round.replace(/\D/g, ''), 10) || 1,
      dateTime: f.fixture.date,
      status: this.mapStatus(f.fixture.status.short),
      minute: f.fixture.status.elapsed ?? undefined,
      homeTeam,
      awayTeam,
      homeScore: f.goals.home ?? 0,
      awayScore: f.goals.away ?? 0,
      stadium: f.fixture.venue.name || homeTeam.stadium,
      city: f.fixture.venue.city || homeTeam.city,
      altitude: homeTeam.altitude,
      tvChannel:
        homeTeam.shortName === 'NAL' ||
        homeTeam.shortName === 'MIL' ||
        homeTeam.shortName === 'AME' ||
        homeTeam.shortName === 'SFE'
          ? 'Win+ Fútbol'
          : 'Win Sports',
      referee: f.fixture.referee ?? undefined,
    };
  }

  async getMatches(options?: MatchQueryOptions): Promise<Match[]> {
    const params: Record<string, string> = {
      league: this.leagueId.toString(),
      season: (options?.season || 2026).toString(),
    };

    if (options?.matchday) {
      params.round = `Apertura - ${options.matchday}`;
    }

    const data = await this.fetchApi<ApiFootballFixture[]>('fixtures', params);

    if (!data || data.length === 0) {
      return this.fallbackProvider.getMatches(options);
    }

    let matches = data.map((f) => this.mapFixtureToMatch(f));

    if (options?.status) {
      matches = matches.filter((m) => m.status === options.status);
    }
    if (options?.phase) {
      matches = matches.filter((m) => m.phase === options.phase);
    }

    return matches;
  }

  async getMatchById(id: number): Promise<MatchDetail | null> {
    const data = await this.fetchApi<ApiFootballFixture[]>('fixtures', {
      id: id.toString(),
    });

    if (!data || data.length === 0) {
      return this.fallbackProvider.getMatchById(id);
    }

    const fixture = data[0];
    const match = this.mapFixtureToMatch(fixture);

    // Mapear Eventos
    const events: MatchEvent[] = (fixture.events || []).map((ev, index) => ({
      id: index + 1,
      matchId: match.id,
      teamId: ev.team.id,
      minute: ev.time.elapsed,
      extraMinute: ev.time.extra ?? undefined,
      type: this.mapEventType(ev.type, ev.detail),
      playerName: ev.player.name || 'Jugador',
      assistName: ev.assist.name || undefined,
      detail: ev.detail,
    }));

    // Mapear Estadísticas
    const stats = this.mapStatistics(
      fixture.statistics,
      match.homeTeam.id,
      match.awayTeam.id
    );

    // Mapear Alineaciones
    const lineups = this.mapLineups(
      fixture.lineups,
      match.homeTeam.id,
      match.awayTeam.id
    );

    // Consultar H2H (últimos 5 enfrentamientos directos)
    const h2hData = await this.fetchApi<ApiFootballFixture[]>('fixtures/headtohead', {
      h2h: `${match.homeTeam.id}-${match.awayTeam.id}`,
      last: '5',
    });

    const recentMatches = (h2hData || []).map((h) => ({
      id: h.fixture.id,
      date: h.fixture.date.split('T')[0],
      homeTeamName: h.teams.home.name,
      awayTeamName: h.teams.away.name,
      homeScore: h.goals.home ?? 0,
      awayScore: h.goals.away ?? 0,
      stadium: h.fixture.venue.name || 'Estadio',
    }));

    const homeWins = recentMatches.filter(
      (m) =>
        (m.homeTeamName === match.homeTeam.name && m.homeScore > m.awayScore) ||
        (m.awayTeamName === match.homeTeam.name && m.awayScore > m.homeScore)
    ).length;
    const awayWins = recentMatches.filter(
      (m) =>
        (m.homeTeamName === match.awayTeam.name && m.homeScore > m.awayScore) ||
        (m.awayTeamName === match.awayTeam.name && m.awayScore > m.homeScore)
    ).length;
    const draws = recentMatches.length - homeWins - awayWins;

    return {
      match,
      events,
      stats,
      lineups,
      headToHead: {
        summary: {
          totalMatches: recentMatches.length,
          homeWins,
          awayWins,
          draws,
        },
        recentMatches,
        homeForm: ['W', 'D', 'W', 'W', 'L'],
        awayForm: ['D', 'W', 'L', 'W', 'D'],
      },
    };
  }

  async getStandings(season?: number, semester?: number): Promise<StandingItem[]> {
    const params: Record<string, string> = {
      league: this.leagueId.toString(),
      season: (season || 2026).toString(),
    };

    const data = await this.fetchApi<ApiFootballStandingResponse[]>('standings', params);
    if (!data || data.length === 0 || !data[0].league?.standings?.[0]) {
      return this.fallbackProvider.getStandings(season, semester);
    }

    const rows = data[0].league.standings[0];

    return rows.map((row) => {
      const team = this.enrichTeam(row.team.id, row.team.name, row.team.logo);
      const formArr = (row.form || 'DDDDD')
        .split('')
        .slice(-5)
        .filter((c): c is 'W' | 'D' | 'L' => c === 'W' || c === 'D' || c === 'L');

      return {
        position: row.rank,
        team,
        played: row.all.played,
        won: row.all.win,
        drawn: row.all.draw,
        lost: row.all.lose,
        goalsFor: row.all.goals.for,
        goalsAgainst: row.all.goals.against,
        goalDifference: row.goalsDiff,
        points: row.points,
        lastFive: formArr,
        isQualificationZone: row.rank <= 8,
      };
    });
  }

  async getReclassification(year?: number): Promise<ReclassificationItem[]> {
    // API-Football no expone reclasificación anual acumulada colombiana;
    // se sirve desde nuestra lógica local / base de datos
    return this.fallbackProvider.getReclassification(year);
  }

  async getRelegation(): Promise<RelegationItem[]> {
    // API-Football no calcula la tabla de promedio de descenso a 3 años de Dimayor
    return this.fallbackProvider.getRelegation();
  }

  async getTeams(): Promise<Team[]> {
    const data = await this.fetchApi<ApiFootballTeamResponse[]>('teams', {
      league: this.leagueId.toString(),
      season: '2026',
    });

    if (!data || data.length === 0) {
      return this.fallbackProvider.getTeams();
    }

    return data.map((item) =>
      this.enrichTeam(
        item.team.id,
        item.team.name,
        item.team.logo,
        item.venue.name,
        item.venue.city
      )
    );
  }

  async getTeamById(id: number): Promise<Team | null> {
    const teams = await this.getTeams();
    return teams.find((t) => t.id === id) || this.fallbackProvider.getTeamById(id);
  }

  async getTeamBySlug(slug: string): Promise<Team | null> {
    const teams = await this.getTeams();
    return teams.find((t) => t.slug === slug) || this.fallbackProvider.getTeamBySlug(slug);
  }

  async getSquad(teamId: number): Promise<LineupPlayer[] | null> {
    // Pendiente: endpoint /players/squads de API-Football (se conecta en la fase de datos reales)
    return this.fallbackProvider.getSquad(teamId);
  }

  private mapStatistics(
    statistics: ApiFootballTeamStatistics[] | undefined,
    homeId: number,
    awayId: number
  ): MatchStats | undefined {
    if (!statistics || statistics.length < 2) return undefined;

    const homeRaw = statistics.find((s) => s.team.id === homeId) || statistics[0];
    const awayRaw = statistics.find((s) => s.team.id === awayId) || statistics[1];

    const extract = (raw: ApiFootballTeamStatistics): TeamStats => {
      const getVal = (label: string): number => {
        const found = raw.statistics.find(
          (item) => item.type.toLowerCase() === label.toLowerCase()
        );
        if (!found || found.value === null) return 0;
        if (typeof found.value === 'string') {
          return parseFloat(found.value.replace('%', '')) || 0;
        }
        return found.value;
      };

      return {
        possession: getVal('Ball Possession') || 50,
        totalShots: getVal('Total Shots'),
        shotsOnTarget: getVal('Shots on Goal'),
        corners: getVal('Corner Kicks'),
        fouls: getVal('Fouls'),
        offsides: getVal('Offsides'),
        yellowCards: getVal('Yellow Cards'),
        redCards: getVal('Red Cards'),
        passes: getVal('Total passes'),
        passAccuracy: getVal('Passes %'),
      };
    };

    return {
      home: extract(homeRaw),
      away: extract(awayRaw),
    };
  }

  private mapLineups(
    lineups: ApiFootballLineup[] | undefined,
    homeId: number,
    awayId: number
  ): { home: MatchLineup; away: MatchLineup } | undefined {
    if (!lineups || lineups.length < 2) return undefined;

    const homeRaw = lineups.find((l) => l.team.id === homeId) || lineups[0];
    const awayRaw = lineups.find((l) => l.team.id === awayId) || lineups[1];

    const mapPos = (pos: string): LineupPlayer['position'] => {
      if (pos === 'G' || pos === 'D' || pos === 'M' || pos === 'F') return pos;
      return 'M';
    };

    const convert = (raw: ApiFootballLineup): MatchLineup => ({
      teamId: raw.team.id,
      formation: raw.formation || '4-2-3-1',
      coach: raw.coach?.name || 'Director Técnico',
      startingXI: raw.startXI.map((item) => ({
        id: item.player.id,
        name: item.player.name,
        number: item.player.number,
        position: mapPos(item.player.pos),
        grid: item.player.grid ?? undefined,
      })),
      substitutes: raw.substitutes.map((item) => ({
        id: item.player.id,
        name: item.player.name,
        number: item.player.number,
        position: mapPos(item.player.pos),
      })),
    });

    return {
      home: convert(homeRaw),
      away: convert(awayRaw),
    };
  }

  private mapEventType(type: string, detail: string): EventType {
    const t = type.toLowerCase();
    const d = (detail || '').toLowerCase();

    if (t === 'goal') {
      if (d.includes('own goal')) return 'OWN_GOAL';
      if (d.includes('penalty') && d.includes('missed')) return 'PENALTY_MISSED';
      if (d.includes('penalty')) return 'PENALTY_GOAL';
      return 'GOAL';
    }
    if (t === 'card') {
      if (d.includes('second yellow')) return 'SECOND_YELLOW';
      if (d.includes('red')) return 'RED_CARD';
      return 'YELLOW_CARD';
    }
    if (t === 'subst') return 'SUBSTITUTION';
    if (t === 'var') return 'VAR_DECISION';

    return 'GOAL';
  }

  private mapStatus(shortStatus: string): Match['status'] {
    switch (shortStatus) {
      case '1H':
      case '2H':
      case 'ET':
      case 'P':
      case 'LIVE':
        return 'LIVE';
      case 'HT':
        return 'HALFTIME';
      case 'FT':
      case 'AET':
      case 'PEN':
        return 'FINISHED';
      case 'PST':
        return 'POSTPONED';
      case 'CANC':
      case 'ABD':
        return 'CANCELLED';
      default:
        return 'SCHEDULED';
    }
  }
}
