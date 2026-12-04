import type { LineupPlayer, Match, MatchEvent, MatchLineup, Team } from '@/types/football';
import { popularName } from '@/lib/team-names';
import { cn } from '@/lib/utils';
import { Crest } from '@/components/ds/Crest';
import { MiniJersey } from '@/components/ds/Jersey';
import { BallIcon, CardIcon } from './icons';

const POS: Record<LineupPlayer['position'], string> = { G: 'POR', D: 'DEF', M: 'MED', F: 'DEL' };

/** Lo que le pasó a cada jugador en el partido, a partir de los eventos. */
function marksFor(events: MatchEvent[]) {
  const map = new Map<string, { goals: number; yellow: boolean; red: boolean; out?: number; in?: number }>();
  const get = (n: string) => map.get(n) ?? map.set(n, { goals: 0, yellow: false, red: false }).get(n)!;
  for (const e of events) {
    if (e.type === 'GOAL' || e.type === 'PENALTY_GOAL') get(e.playerName).goals++;
    if (e.type === 'YELLOW_CARD') get(e.playerName).yellow = true;
    if (e.type === 'RED_CARD' || e.type === 'SECOND_YELLOW') get(e.playerName).red = true;
    if (e.type === 'SUBSTITUTION') {
      get(e.playerName).in = e.minute;
      if (e.assistName) get(e.assistName).out = e.minute;
    }
  }
  return map;
}
type Marks = ReturnType<typeof marksFor>;

const surname = (n: string) => {
  const parts = n.trim().split(/\s+/);
  return parts.length > 2 && parts[parts.length - 1].length <= 3 ? parts.slice(-2).join(' ') : parts[parts.length - 1];
};

function Player({ p, team, marks, x, y }: { p: LineupPlayer; team: Team; marks: Marks; x: number; y: number }) {
  const m = marks.get(p.name);
  return (
    <li
      className="absolute flex w-[64px] -translate-x-1/2 -translate-y-1/2 flex-col items-center sm:w-[84px]"
      style={{ left: `${x}%`, top: `${y}%` }}
      title={`${p.number} · ${p.name}`}
    >
      <span className="relative">
        <MiniJersey team={team} number={p.number} className="block w-[34px] drop-shadow-[0_2px_0_rgba(0,0,0,0.25)] sm:w-[44px]" />
        {p.isCaptain && (
          <span className="absolute -left-1.5 top-0 grid h-4 w-4 place-items-center bg-ink font-display text-[11px] font-black text-paper" aria-label="Capitán">
            C
          </span>
        )}
        <span className="absolute -right-2 -top-1 flex gap-px">
          {m?.red ? <CardIcon color="red" size={13} /> : m?.yellow ? <CardIcon color="yellow" size={13} /> : null}
          {Array.from({ length: m?.goals ?? 0 }, (_, i) => (
            <BallIcon key={i} size={13} className="text-ink" />
          ))}
        </span>
        {m?.out != null && (
          <span className="absolute -bottom-1 -right-3 bg-loss px-0.5 font-display text-[10px] font-black leading-[13px] text-white">↓{m.out}&apos;</span>
        )}
      </span>
      <span className="mt-0.5 max-w-full truncate bg-paper px-1 text-[11px] font-semibold leading-[15px] sm:text-[12px]">{surname(p.name)}</span>
    </li>
  );
}

/** Coordenadas en la cancha a partir de la grilla "fila:columna" de la API. */
function place(xi: LineupPlayer[], half: 'top' | 'bottom') {
  const rows = new Map<number, LineupPlayer[]>();
  xi.forEach((p) => {
    const r = Number(p.grid?.split(':')[0] ?? 1);
    rows.set(r, [...(rows.get(r) ?? []), p]);
  });
  const nRows = Math.max(...Array.from(rows.keys()));
  const out: { p: LineupPlayer; x: number; y: number }[] = [];
  rows.forEach((ps, r) => {
    const sorted = [...ps].sort((a, b) => Number(a.grid?.split(':')[1]) - Number(b.grid?.split(':')[1]));
    sorted.forEach((p, i) => {
      const n = sorted.length;
      const col = half === 'bottom' ? i : n - 1 - i;
      const t = nRows === 1 ? 0 : (r - 1) / (nRows - 1);
      out.push({ p, x: ((col + 0.5) / n) * 100, y: half === 'bottom' ? 94 - t * 35 : 6 + t * 35 });
    });
  });
  return out;
}

/** Cancha en tiza sobre papel (marca en blanco y negro: el color lo ponen las camisetas). */
function Pitch({ match, home, away, marks }: { match: Match; home: MatchLineup; away: MatchLineup; marks: Marks }) {
  return (
    <div className="relative mx-auto aspect-[68/105] w-full max-w-[520px] border-2 border-ink bg-surface">
      {/* Líneas */}
      <div aria-hidden className="absolute inset-[3%] border border-line-strong">
        <div className="absolute inset-x-0 top-1/2 border-t border-line-strong" />
        <div className="absolute left-1/2 top-1/2 aspect-square w-[27%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-line-strong" />
        {(['top-0 border-t-0', 'bottom-0 border-b-0'] as const).map((pos) => (
          <div key={pos} className={cn('absolute left-1/2 h-[16%] w-[59%] -translate-x-1/2 border border-line-strong', pos)}>
            <div className={cn('absolute left-1/2 h-[37%] w-[46%] -translate-x-1/2 border border-line-strong', pos)} />
          </div>
        ))}
      </div>
      <ul aria-label={`Titulares de ${popularName(match.awayTeam)}`}>
        {place(away.startingXI, 'top').map(({ p, x, y }) => (
          <Player key={p.id} p={p} team={match.awayTeam} marks={marks} x={x} y={y} />
        ))}
      </ul>
      <ul aria-label={`Titulares de ${popularName(match.homeTeam)}`}>
        {place(home.startingXI, 'bottom').map(({ p, x, y }) => (
          <Player key={p.id} p={p} team={match.homeTeam} marks={marks} x={x} y={y} />
        ))}
      </ul>
    </div>
  );
}

function Bench({ team, lineup, marks }: { team: Team; lineup: MatchLineup; marks: Marks }) {
  return (
    <section aria-label={`Suplentes de ${popularName(team)}`} className="border-2 border-ink bg-surface">
      <header className="flex items-center gap-2.5 border-b border-line px-4 py-3">
        <Crest team={team} size={26} />
        <h3 className="font-display text-[20px] font-black uppercase leading-none">{popularName(team)}</h3>
        <span className="ml-auto font-display text-[18px] font-extrabold text-muted">{lineup.formation}</span>
      </header>
      <p className="border-b border-line px-4 py-2 text-[14px]">
        <span className="text-muted">DT </span>
        <b className="font-semibold">{lineup.coach}</b>
      </p>
      <p className="px-4 pb-1 pt-2.5 text-[12px] font-bold uppercase tracking-[0.08em] text-muted">Suplentes</p>
      <ul className="pb-2">
        {lineup.substitutes.map((p) => {
          const m = marks.get(p.name);
          return (
            <li key={p.id} className="grid grid-cols-[28px_1fr_auto] items-center gap-2 px-4 py-1.5 text-[15px]">
              <span className="font-display text-[17px] font-extrabold text-muted">{p.number}</span>
              <span className={cn('truncate', m?.in != null && 'font-semibold')}>
                {p.name}
                {m?.in != null && <span className="ml-1.5 text-[13px] font-bold text-win">↑{m.in}&apos;</span>}
              </span>
              <span className="text-[11px] font-bold tracking-[0.06em] text-muted">{POS[p.position]}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Lineups({ match, lineups, events }: { match: Match; lineups?: { home: MatchLineup; away: MatchLineup }; events: MatchEvent[] }) {
  if (!lineups) {
    return (
      <p className="border-2 border-dashed border-line-strong p-8 text-center text-muted">
        {match.status === 'SCHEDULED'
          ? 'Las alineaciones se confirman más o menos una hora antes del partido.'
          : 'Las alineaciones de este partido no están disponibles.'}
      </p>
    );
  }
  const marks = marksFor(events);
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-stretch">
      <Pitch match={match} home={lineups.home} away={lineups.away} marks={marks} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 lg:content-between">
        {/* Mismo orden que la cancha: el visitante juega arriba, el local abajo */}
        <Bench team={match.awayTeam} lineup={lineups.away} marks={marks} />
        <Bench team={match.homeTeam} lineup={lineups.home} marks={marks} />
      </div>
    </div>
  );
}
