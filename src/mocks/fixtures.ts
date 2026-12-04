import type { Match, Team } from '@/types/football';

// Genera las fechas que faltan del todos contra todos (hasta la 19) para los datos de prueba.
// Con la API real esto no hace falta: el calendario completo llega con getMatches().

const LAST_MATCHDAY = 19;
const TV = ['Win Sports', 'Win+ Fútbol'];
const SLOTS = ['T14:00:00-05:00', 'T16:10:00-05:00', 'T18:20:00-05:00', 'T20:30:00-05:00'];

function addDays(isoDate: string, days: number) {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function makeMatch(id: number, matchday: number, home: Team, away: Team, i: number, firstDay: string): Match {
  const day = addDays(firstDay, i < 5 ? 0 : 1); // media fecha el sábado, media el domingo
  return {
    id,
    season: 2026,
    phase: 'TODOS_CONTRA_TODOS',
    matchday,
    dateTime: `${day}${SLOTS[i % SLOTS.length]}`,
    status: 'SCHEDULED',
    homeTeam: home,
    awayTeam: away,
    homeScore: 0,
    awayScore: 0,
    stadium: home.stadium,
    city: home.city,
    altitude: home.altitude,
    tvChannel: TV[(id + i) % TV.length],
  };
}

/**
 * Completa la fecha `from` (respetando los partidos que ya existan) y crea las siguientes
 * hasta la 19 con el método del círculo, para que cada club juegue una vez por fecha.
 */
export function remainingFixtures(teams: Team[], existing: Match[], from: number, firstDay: string): Match[] {
  const out: Match[] = [];
  let id = 2000;

  // 1) Completar la fecha `from`
  const taken = new Set(existing.filter((m) => m.matchday === from).flatMap((m) => [m.homeTeam.id, m.awayTeam.id]));
  const free = teams.filter((t) => !taken.has(t.id));
  const already = existing.filter((m) => m.matchday === from).length;
  for (let i = 0; i + 1 < free.length; i += 2) {
    out.push(makeMatch(id++, from, free[i], free[i + 1], already + i / 2, firstDay));
  }

  // 2) Fechas siguientes: método del círculo (el primero fijo, el resto rota)
  const ring = [...teams];
  for (let md = from + 1, round = 0; md <= LAST_MATCHDAY; md++, round++) {
    const rot = [ring[0], ...ring.slice(1).slice(round % (ring.length - 1)), ...ring.slice(1).slice(0, round % (ring.length - 1))];
    const day = addDays(firstDay, 7 * (md - from));
    for (let i = 0; i < rot.length / 2; i++) {
      const a = rot[i];
      const b = rot[rot.length - 1 - i];
      const flip = (md + i) % 2 === 0;
      out.push(makeMatch(id++, md, flip ? b : a, flip ? a : b, i, day));
    }
  }
  return out;
}
