import type { Match, MatchEvent } from '@/types/football';
import { matchSwatches } from '@/lib/club-colors';
import { cn } from '@/lib/utils';
import { BallIcon, CardIcon, SubIcon } from './icons';

const GOALS = new Set(['GOAL', 'PENALTY_GOAL', 'OWN_GOAL']);

function minuteLabel(e: MatchEvent) {
  return e.extraMinute ? `${e.minute}+${e.extraMinute}'` : `${e.minute}'`;
}

function Icon({ e }: { e: MatchEvent }) {
  switch (e.type) {
    case 'GOAL':
    case 'PENALTY_GOAL':
    case 'OWN_GOAL':
      return <BallIcon size={18} />;
    case 'YELLOW_CARD':
      return <CardIcon color="yellow" />;
    case 'RED_CARD':
      return <CardIcon color="red" />;
    case 'SECOND_YELLOW':
      return <CardIcon color="second" />;
    case 'SUBSTITUTION':
      return <SubIcon />;
    case 'PENALTY_MISSED':
      return <span className="font-display text-[12px] font-black text-loss">PEN</span>;
    case 'VAR_DECISION':
      return <span className="border border-current px-1 font-display text-[11px] font-black leading-[14px]">VAR</span>;
  }
}

const TITLE: Partial<Record<MatchEvent['type'], string>> = {
  PENALTY_GOAL: 'Gol de penal',
  OWN_GOAL: 'Autogol',
  PENALTY_MISSED: 'Penal errado',
  SECOND_YELLOW: 'Doble amarilla',
  VAR_DECISION: 'Revisión VAR',
};

function Divider({ children, strong }: { children: React.ReactNode; strong?: boolean }) {
  return (
    <li className="flex items-center gap-3 py-1" aria-hidden={false}>
      <span className="h-px flex-1 bg-line-strong" />
      <span
        className={cn(
          'font-display text-[15px] font-extrabold uppercase tracking-[0.04em]',
          strong ? 'bg-ink px-2.5 py-1 text-paper' : 'text-muted',
        )}
      >
        {children}
      </span>
      <span className="h-px flex-1 bg-line-strong" />
    </li>
  );
}

/** Línea de tiempo central: local a la izquierda, visitante a la derecha, lo más reciente arriba. */
export function Timeline({ match, events }: { match: Match; events: MatchEvent[] }) {
  const sw = matchSwatches(match.homeTeam, match.awayTeam);
  const live = match.status === 'LIVE' || match.status === 'HALFTIME';

  // Marcador parcial después de cada gol
  let h = 0;
  let a = 0;
  const rows = [...events]
    .sort((x, y) => x.minute - y.minute || (x.extraMinute ?? 0) - (y.extraMinute ?? 0) || x.id - y.id)
    .map((e) => {
      if (GOALS.has(e.type)) {
        if (e.teamId === match.homeTeam.id) h++;
        else a++;
      }
      return { e, score: `${h}-${a}`, half: { h, a } };
    });
  const firstHalf = rows.filter((r) => r.e.minute <= 45);
  const htScore = firstHalf.length ? firstHalf[firstHalf.length - 1].half : { h: 0, a: 0 };
  const pastHalf = match.status === 'FINISHED' || (match.minute ?? 0) > 45 || rows.some((r) => r.e.minute > 45);

  const items: React.ReactNode[] = [];
  if (match.status === 'FINISHED') items.push(<Divider key="ft" strong>Final · {match.homeScore}-{match.awayScore}</Divider>);
  else if (live) items.push(<Divider key="now" strong>{match.status === 'HALFTIME' ? 'Entretiempo' : `En vivo · ${match.minute}'`}</Divider>);

  const reversed = [...rows].reverse();
  let htPlaced = false;
  for (const r of reversed) {
    if (pastHalf && !htPlaced && r.e.minute <= 45) {
      items.push(<Divider key="ht">Entretiempo · {htScore.h}-{htScore.a}</Divider>);
      htPlaced = true;
    }
    const home = r.e.teamId === match.homeTeam.id;
    const goal = GOALS.has(r.e.type);
    const color = home ? sw.home : sw.away;
    const sub = r.e.type === 'SUBSTITUTION';
    items.push(
      <li key={r.e.id} className="grid grid-cols-[minmax(0,1fr)_52px_minmax(0,1fr)] items-center">
        <div className={cn('flex', home ? 'col-start-1 justify-end' : 'col-start-3 justify-start')}>
          <div
            className={cn(
              'grid max-w-full gap-0.5 py-2',
              home ? 'justify-items-end text-right' : 'justify-items-start text-left',
              goal && 'border-2 border-ink bg-surface px-3',
            )}
            style={goal ? { [home ? 'borderRightWidth' : 'borderLeftWidth']: 6, [home ? 'borderRightColor' : 'borderLeftColor']: color.bg } : undefined}
          >
            {goal && (
              <span className="font-display text-[13px] font-extrabold uppercase tracking-[0.06em] text-muted">
                {TITLE[r.e.type] ?? 'Gol'} · {r.score}
              </span>
            )}
            {!goal && TITLE[r.e.type] && <span className="text-[12px] font-bold uppercase tracking-[0.06em] text-muted">{TITLE[r.e.type]}</span>}
            <span className={cn('max-w-full truncate', goal ? 'font-display text-[21px] font-black uppercase leading-none' : 'text-[15px] font-semibold')}>
              {sub && <span className="text-win">↑ </span>}
              {r.e.playerName}
            </span>
            {r.e.assistName && (
              <span className="max-w-full truncate text-[13px] text-muted">
                {sub ? <><span className="text-loss">↓ </span>{r.e.assistName}</> : `Asistencia: ${r.e.assistName}`}
              </span>
            )}
            {r.e.detail && !sub && <span className="text-[13px] text-muted">{r.e.detail}</span>}
          </div>
        </div>
        <div className="col-start-2 row-start-1 grid justify-items-center gap-1">
          <span className="grid h-7 min-w-7 place-items-center"><Icon e={r.e} /></span>
          <span className="font-display text-[15px] font-extrabold text-muted">{minuteLabel(r.e)}</span>
        </div>
      </li>,
    );
  }
  if (pastHalf && !htPlaced) items.push(<Divider key="ht">Entretiempo · {htScore.h}-{htScore.a}</Divider>);
  items.push(<Divider key="ko">Inicio</Divider>);

  return (
    <ol aria-label="Eventos del partido" className="relative grid gap-1.5">
      {items}
    </ol>
  );
}
