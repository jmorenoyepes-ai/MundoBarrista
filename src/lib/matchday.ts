import type { Match, StandingItem } from '@/types/football';

export const isLive = (m: Match) => m.status === 'LIVE' || m.status === 'HALFTIME';

// Clásicos y partidos de rivalidad: suben de prioridad al elegir el destacado.
const CLASICOS = [
  ['atletico-nacional', 'millonarios'],
  ['america-de-cali', 'deportivo-cali'],
  ['atletico-nacional', 'independiente-medellin'],
  ['millonarios', 'independiente-santa-fe'],
  ['atletico-nacional', 'america-de-cali'],
  ['millonarios', 'america-de-cali'],
  ['junior', 'atletico-nacional'],
  ['deportivo-pereira', 'once-caldas'],
];

function isClasico(m: Match) {
  const pair = [m.homeTeam.slug, m.awayTeam.slug];
  return CLASICOS.some(([a, b]) => pair.includes(a) && pair.includes(b));
}

/**
 * El partido que va arriba en grande: primero lo que está en vivo, luego lo que viene,
 * luego lo terminado. Dentro de cada grupo pesa ser clásico y la posición en la tabla.
 */
export function pickFeatured(matches: Match[], standings: StandingItem[]): Match | undefined {
  const pos = new Map(standings.map((s) => [s.team.id, s.position]));
  const rank = (m: Match) => (pos.get(m.homeTeam.id) ?? 20) + (pos.get(m.awayTeam.id) ?? 20);
  const stage = (m: Match) => (isLive(m) ? 0 : m.status === 'SCHEDULED' ? 1 : 2);
  return [...matches].sort(
    (a, b) =>
      stage(a) - stage(b) ||
      Number(isClasico(b)) - Number(isClasico(a)) ||
      rank(a) - rank(b) ||
      a.dateTime.localeCompare(b.dateTime),
  )[0];
}

/** Jornada a mostrar al abrir: la que tiene partidos en vivo, si no la próxima por jugar, si no la última. */
export function currentMatchday(matches: Match[]): number {
  const live = matches.find(isLive);
  if (live) return live.matchday;
  const next = matches.filter((m) => m.status === 'SCHEDULED').sort((a, b) => a.dateTime.localeCompare(b.dateTime))[0];
  if (next) return next.matchday;
  return Math.max(...matches.map((m) => m.matchday), 1);
}

const dayFmt = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'America/Bogota' });
const keyFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' });

/** "miércoles 25 nov" → para encabezados de día. */
export function dayLabel(iso: string) {
  return dayFmt.format(new Date(iso)).replace('.', '');
}

/** Agrupa partidos por día (hora de Colombia), en orden. */
export function byDay(matches: Match[]) {
  const groups = new Map<string, Match[]>();
  for (const m of [...matches].sort((a, b) => a.dateTime.localeCompare(b.dateTime))) {
    const k = keyFmt.format(new Date(m.dateTime));
    groups.set(k, [...(groups.get(k) ?? []), m]);
  }
  return Array.from(groups.values());
}
