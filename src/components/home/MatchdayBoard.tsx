'use client';

import { useMemo, useState } from 'react';
import type { Match, StandingItem } from '@/types/football';
import { MatchdayChips } from '@/components/ds/Controls';
import { MatchRow, Scoreboard } from '@/components/ds/Match';
import { byDay, dayLabel, isLive, pickFeatured } from '@/lib/matchday';

const PHASE: Record<string, string> = {
  TODOS_CONTRA_TODOS: 'Todos contra todos',
  CUADRANGULARES: 'Cuadrangulares',
  FINAL: 'Final',
};

function Group({ title, count, live, children }: { title: string; count: number; live?: boolean; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="grid gap-3">
      <h2 className="flex items-baseline gap-2.5 border-b-2 border-ink pb-2 font-display text-[22px] font-black uppercase leading-none">
        {live && <i aria-hidden className="h-2.5 w-2.5 translate-y-[-2px] rounded-full bg-live motion-safe:animate-[mb-pulse_1.6s_ease-in-out_infinite]" />}
        <span className={live ? 'text-live' : undefined}>{title}</span>
        <span className="text-[16px] text-muted">{count}</span>
      </h2>
      {children}
    </section>
  );
}

const grid = 'grid grid-cols-1 gap-2.5 sm:grid-cols-2';

/** Jornada: selector de fecha, partido destacado y el resto agrupado por estado. */
export function MatchdayBoard({
  matches,
  standings,
  initial,
}: {
  matches: Match[];
  standings: StandingItem[];
  initial: number;
}) {
  const days = useMemo(() => Array.from(new Set(matches.map((m) => m.matchday))).sort((a, b) => a - b), [matches]);
  const [day, setDay] = useState(initial);

  const list = matches.filter((m) => m.matchday === day);
  const featured = pickFeatured(list, standings);
  const rest = list.filter((m) => m !== featured);
  const live = rest.filter(isLive);
  const next = rest.filter((m) => m.status === 'SCHEDULED');
  const done = rest.filter((m) => m.status === 'FINISHED').sort((a, b) => b.dateTime.localeCompare(a.dateTime));
  const liveTotal = list.filter(isLive).length;

  return (
    <div className="grid gap-7">
      <header className="grid gap-4">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-muted">
              Liga BetPlay 2026-II · {PHASE[list[0]?.phase ?? ''] ?? 'Liga'}
            </p>
            <h1 className="font-display text-[clamp(52px,9vw,96px)] font-black uppercase leading-[0.85]">Fecha {day}</h1>
          </div>
          {liveTotal > 0 && (
            <p className="pb-1.5 text-[15px] font-bold text-live" aria-live="polite">
              {liveTotal === 1 ? '1 partido en vivo' : `${liveTotal} partidos en vivo`}
            </p>
          )}
        </div>
        <MatchdayChips
          items={days.map((d) => ({ id: String(d), label: `Fecha ${d}` }))}
          value={String(day)}
          onChange={(id) => setDay(Number(id))}
        />
      </header>

      {featured ? (
        <Scoreboard match={featured} />
      ) : (
        <p className="border-2 border-dashed border-line-strong p-8 text-center text-muted">No hay partidos cargados para esta fecha.</p>
      )}

      {live.length > 0 && (
        <Group title="En vivo" count={live.length} live>
          <div className={grid}>{live.map((m) => <MatchRow key={m.id} match={m} />)}</div>
        </Group>
      )}

      {next.length > 0 && (
        <Group title="Próximos" count={next.length}>
          {byDay(next).map((g) => (
            <div key={g[0].id} className="grid gap-2">
              <h3 className="text-[13px] font-bold uppercase tracking-[0.08em] text-muted">{dayLabel(g[0].dateTime)}</h3>
              <div className={grid}>{g.map((m) => <MatchRow key={m.id} match={m} />)}</div>
            </div>
          ))}
        </Group>
      )}

      {done.length > 0 && (
        <Group title="Finalizados" count={done.length}>
          <div className={grid}>{done.map((m) => <MatchRow key={m.id} match={m} />)}</div>
        </Group>
      )}
    </div>
  );
}
