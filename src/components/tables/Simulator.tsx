'use client';

import { useEffect, useMemo, useState } from 'react';
import { LayoutGroup, MotionConfig, motion } from 'framer-motion';
import { ArrowDown, ArrowUp, Check, Minus, Plus, X } from 'lucide-react';
import type { Match, RelegationItem, StandingItem } from '@/types/football';
import { teamSwatch } from '@/lib/club-colors';
import { popularName } from '@/lib/team-names';
import { cn } from '@/lib/utils';
import {
  DEFAULT_PICK,
  QUALIFY,
  RELEGATED,
  outcome,
  projectRelegation,
  projectStandings,
  randomPick,
  type Pick,
  type Picks,
} from '@/lib/simulator';
import { Crest } from '@/components/ds/Crest';
import { MatchdayChips, Tabs } from '@/components/ds/Controls';

const STORE = 'mb-simulador';
const avgFmt = new Intl.NumberFormat('es-CO', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const sign = (n: number) => (n > 0 ? `+${n}` : String(n));

// ------------------------------------------------------------
// Fila de partido: Local / Empate / Visitante y, si se elige, el marcador
// ------------------------------------------------------------
function Stepper({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  const btn =
    'grid h-9 w-9 place-items-center border border-line-strong text-ink transition-[transform,background-color] duration-100 ease-out active:scale-[0.92] active:bg-surface-2 disabled:opacity-30 [@media(hover:hover)]:hover:bg-surface-2';
  return (
    <span className="inline-flex items-center gap-1.5" role="group" aria-label={label}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value === 0} aria-label={`Restar gol a ${label}`}>
        <Minus size={15} strokeWidth={2.5} />
      </button>
      <output className="w-[1.4ch] text-center font-display text-[24px] font-black leading-none" aria-live="polite">
        {value}
      </output>
      <button type="button" className={btn} onClick={() => onChange(Math.min(value + 1, 15))} aria-label={`Sumar gol a ${label}`}>
        <Plus size={15} strokeWidth={2.5} />
      </button>
    </span>
  );
}

function MatchPicker({ match, pick, onPick }: { match: Match; pick?: Pick; onPick: (p?: Pick) => void }) {
  const o = pick ? outcome(pick) : null;
  const home = popularName(match.homeTeam);
  const away = popularName(match.awayTeam);
  const live = match.status === 'LIVE' || match.status === 'HALFTIME';
  const opts = [
    { id: 'H', label: 'L', title: `Gana ${home}` },
    { id: 'D', label: 'E', title: 'Empate' },
    { id: 'A', label: 'V', title: `Gana ${away}` },
  ] as const;
  return (
    <li className={cn('grid gap-2.5 border bg-surface px-3 py-2.5', pick ? 'border-ink' : 'border-line')}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2.5">
        <span className={cn('flex min-w-0 items-center justify-end gap-2 text-right text-[15px] font-semibold', o === 'A' && 'text-muted')}>
          <span className="truncate">{home}</span>
          <Crest team={match.homeTeam} size={22} className="hidden shrink-0 sm:block" />
        </span>
        <span className="flex" role="radiogroup" aria-label={`Resultado de ${home} contra ${away}`}>
          {opts.map((op) => {
            const on = o === op.id;
            return (
              <button
                key={op.id}
                type="button"
                role="radio"
                aria-checked={on}
                title={op.title}
                aria-label={op.title}
                onClick={() => onPick(on ? undefined : { ...DEFAULT_PICK[op.id] })}
                className={cn(
                  '-ml-px grid h-10 w-10 place-items-center border-2 font-display text-[18px] font-black transition-[transform,background-color,color] duration-100 ease-out first:ml-0 active:scale-[0.94]',
                  on ? 'z-10 border-ink bg-ink text-paper' : 'border-line-strong text-muted [@media(hover:hover)]:hover:text-ink',
                )}
              >
                {op.label}
              </button>
            );
          })}
        </span>
        <span className={cn('flex min-w-0 items-center gap-2 text-[15px] font-semibold', o === 'H' && 'text-muted')}>
          <Crest team={match.awayTeam} size={22} className="hidden shrink-0 sm:block" />
          <span className="truncate">{away}</span>
        </span>
      </div>
      {pick ? (
        <div className="grid grid-cols-[minmax(0,1fr)_40px_minmax(0,1fr)] items-center gap-2.5">
          <span className="flex justify-end">
            <Stepper value={pick.h} onChange={(h) => onPick({ ...pick, h })} label={home} />
          </span>
          <button
            type="button"
            onClick={() => onPick(undefined)}
            aria-label="Quitar este resultado"
            className="grid h-9 w-10 place-items-center text-muted transition-colors duration-150 [@media(hover:hover)]:hover:text-ink"
          >
            <X size={16} />
          </button>
          <Stepper value={pick.a} onChange={(a) => onPick({ ...pick, a })} label={away} />
        </div>
      ) : (
        live && (
          <p className="text-center text-[12px] font-bold uppercase tracking-[0.06em] text-live">
            En vivo {match.minute}&apos; · va {match.homeScore}-{match.awayScore}
          </p>
        )
      )}
    </li>
  );
}

// ------------------------------------------------------------
// Tablas proyectadas (las filas se deslizan a su nuevo puesto)
// ------------------------------------------------------------
function Change({ before, now }: { before: number; now: number }) {
  const d = before - now;
  if (d === 0) return <span className="w-6 text-center text-[12px] text-muted" aria-label="Sin cambio">·</span>;
  return (
    <span
      className={cn('inline-flex w-6 items-center justify-center text-[12px] font-bold', d > 0 ? 'text-win' : 'text-loss')}
      aria-label={d > 0 ? `Sube ${d}` : `Baja ${-d}`}
    >
      {d > 0 ? <ArrowUp size={12} strokeWidth={3} /> : <ArrowDown size={12} strokeWidth={3} />}
      {Math.abs(d)}
    </span>
  );
}

const rowMotion = { layout: 'position' as const, transition: { duration: 0.32, ease: [0.23, 1, 0.32, 1] as [number, number, number, number] } };

function TeamTab({ team }: { team: Match['homeTeam'] }) {
  const sw = teamSwatch(team);
  return <i aria-hidden className="h-5 w-1.5 shrink-0" style={{ background: sw.bg, boxShadow: sw.needsOutline ? 'inset 0 0 0 1px var(--line-strong)' : undefined }} />;
}

function ProjectedStandings({ rows }: { rows: ReturnType<typeof projectStandings> }) {
  return (
    <div className="border-2 border-ink bg-surface">
      <div className="grid grid-cols-[28px_24px_minmax(0,1fr)_32px_40px_56px] items-center gap-1.5 border-b border-line px-3 py-2 text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
        <span>#</span>
        <span />
        <span>Equipo</span>
        <span className="text-center">PJ</span>
        <span className="text-center">DG</span>
        <span className="text-right">Pts</span>
      </div>
      <ol aria-label="Tabla de posiciones proyectada">
        {rows.map((r) => (
          <motion.li
            key={r.team.id}
            {...rowMotion}
            className={cn(
              'relative grid grid-cols-[28px_24px_minmax(0,1fr)_32px_40px_56px] items-center gap-1.5 bg-surface px-3 py-2 text-[15px]',
              r.position === QUALIFY ? 'border-b-2 border-b-ink' : 'border-b border-line last:border-b-0',
            )}
          >
            {r.position <= QUALIFY && <i aria-hidden className="absolute inset-y-1 left-0 w-1 bg-win" />}
            <span className="font-bold text-muted">{r.position}</span>
            <Change before={r.before} now={r.position} />
            <span className="flex min-w-0 items-center gap-2 font-semibold">
              <TeamTab team={r.team} />
              <Crest team={r.team} size={20} />
              <span className="truncate">{popularName(r.team)}</span>
              {r.clinched && (
                <span className="inline-flex shrink-0 items-center text-win" title="Clasificado a cuadrangulares pase lo que pase">
                  <Check size={15} strokeWidth={3} aria-hidden />
                  <span className="sr-only">Clasificado</span>
                </span>
              )}
              {r.out && (
                <span className="inline-flex shrink-0 items-center text-loss" title="Ya no puede llegar a los 8">
                  <X size={15} strokeWidth={3} aria-hidden />
                  <span className="sr-only">Sin opciones</span>
                </span>
              )}
            </span>
            <span className="text-center">{r.played}</span>
            <span className="text-center">{sign(r.gd)}</span>
            <span className="text-right">
              {r.added > 0 && <span className="mr-1 text-[12px] font-bold text-win">+{r.added}</span>}
              <b className="font-display text-[18px] font-extrabold">{r.points}</b>
            </span>
          </motion.li>
        ))}
      </ol>
      <p className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line px-3 py-2.5 text-[12px] text-muted">
        <span className="inline-flex items-center gap-1.5"><i className="h-3 w-1 bg-win" aria-hidden /> Cuadrangulares</span>
        <span className="inline-flex items-center gap-1"><Check size={13} strokeWidth={3} className="text-win" aria-hidden /> Clasificado pase lo que pase</span>
        <span className="inline-flex items-center gap-1"><X size={13} strokeWidth={3} className="text-loss" aria-hidden /> Ya no llega</span>
      </p>
    </div>
  );
}

function ProjectedRelegation({ rows }: { rows: ReturnType<typeof projectRelegation> }) {
  const cutAt = rows.length - RELEGATED;
  const shown = [...rows].reverse(); // los últimos arriba, como en la tabla del descenso
  return (
    <div className="border-2 border-ink bg-surface">
      <div className="grid grid-cols-[28px_24px_minmax(0,1fr)_40px_64px] items-center gap-1.5 border-b border-line px-3 py-2 text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
        <span>#</span>
        <span />
        <span>Equipo</span>
        <span className="text-center">PJ</span>
        <span className="text-right">Prom.</span>
      </div>
      <ol aria-label="Promedio del descenso proyectado">
        {shown.map((r) => {
          const zone = r.position > cutAt;
          return (
            <motion.li
              key={r.team.id}
              {...rowMotion}
              className={cn(
                'relative grid grid-cols-[28px_24px_minmax(0,1fr)_40px_64px] items-center gap-1.5 bg-surface px-3 py-2 text-[15px]',
                r.position === cutAt + 1 ? 'border-b-2 border-b-ink' : 'border-b border-line last:border-b-0',
              )}
            >
              {zone && <i aria-hidden className="absolute inset-y-1 left-0 w-1 bg-loss" />}
              <span className="font-bold text-muted">{r.position}</span>
              <Change before={r.before} now={r.position} />
              <span className="flex min-w-0 items-center gap-2 font-semibold">
                <TeamTab team={r.team} />
                <Crest team={r.team} size={20} />
                <span className="truncate">{popularName(r.team)}</span>
                {r.added > 0 && <span className="text-[12px] font-bold text-win">+{r.added}</span>}
              </span>
              <span className="text-center">{r.played}</span>
              <b className={cn('text-right font-display text-[18px] font-extrabold', zone && 'text-loss')}>{avgFmt.format(r.average)}</b>
            </motion.li>
          );
        })}
      </ol>
      <p className="border-t border-line px-3 py-2.5 text-[12px] text-muted">
        <span className="inline-flex items-center gap-1.5"><i className="h-3 w-1 bg-loss" aria-hidden /> Bajan los dos últimos</span>
      </p>
    </div>
  );
}

// ------------------------------------------------------------
// Simulador
// ------------------------------------------------------------
export function Simulator({ pending, standings, relegation }: { pending: Match[]; standings: StandingItem[]; relegation: RelegationItem[] }) {
  const days = useMemo(() => Array.from(new Set(pending.map((m) => m.matchday))), [pending]);
  const [scope, setScope] = useState<string>(String(days[0] ?? 'todas'));
  const [picks, setPicks] = useState<Picks>({});
  const [view, setView] = useState<'posiciones' | 'descenso'>('posiciones');
  const [pane, setPane] = useState<'partidos' | 'tabla'>('partidos');

  // Los resultados elegidos se guardan en este navegador (solo los de partidos que siguen pendientes)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) ?? '{}') as Picks;
      const ids = new Set(pending.map((m) => m.id));
      setPicks(Object.fromEntries(Object.entries(saved).filter(([id]) => ids.has(Number(id)))));
    } catch {}
  }, [pending]);
  const save = (next: Picks) => {
    setPicks(next);
    try {
      localStorage.setItem(STORE, JSON.stringify(next));
    } catch {}
  };

  const visible = scope === 'todas' ? pending : pending.filter((m) => m.matchday === Number(scope));
  const setOne = (id: number, p?: Pick) => {
    const next = { ...picks };
    if (p) next[id] = p;
    else delete next[id];
    save(next);
  };
  const fillRandom = () => {
    const next = { ...picks };
    visible.forEach((m) => {
      if (!next[m.id]) next[m.id] = randomPick();
    });
    save(next);
  };
  const clear = () => {
    const next = { ...picks };
    visible.forEach((m) => delete next[m.id]);
    save(next);
  };

  const projected = useMemo(() => projectStandings(standings, pending, picks), [standings, pending, picks]);
  const projectedRel = useMemo(() => projectRelegation(relegation, pending, picks), [relegation, pending, picks]);
  const done = pending.filter((m) => picks[m.id]).length;
  const doneHere = visible.filter((m) => picks[m.id]).length;

  if (!pending.length) {
    return <p className="border-2 border-dashed border-line-strong p-8 text-center text-muted">No quedan partidos por jugar en el todos contra todos.</p>;
  }

  const groups = scope === 'todas' ? days.map((d) => ({ d, ms: pending.filter((m) => m.matchday === d) })) : [{ d: Number(scope), ms: visible }];

  const matchesPane = (
    <div className="grid content-start gap-4">
      <MatchdayChips
        items={[...days.map((d) => ({ id: String(d), label: `Fecha ${d}` })), { id: 'todas', label: `Todas (${days.length})` }]}
        value={scope}
        onChange={setScope}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] text-muted" aria-live="polite">
          <b className="font-display text-[18px] font-extrabold text-ink">{doneHere}</b> de {visible.length} simulados
          {scope !== 'todas' && done > doneHere && <> · {done} en total</>}
        </p>
        <span className="flex gap-2">
          <button
            type="button"
            onClick={fillRandom}
            disabled={doneHere === visible.length}
            className="min-h-10 border-2 border-ink px-3.5 font-display text-[15px] font-extrabold uppercase transition-transform duration-150 ease-out active:scale-[0.97] disabled:opacity-40"
          >
            Llenar al azar
          </button>
          <button
            type="button"
            onClick={clear}
            disabled={doneHere === 0}
            className="min-h-10 px-3 font-display text-[15px] font-extrabold uppercase text-muted transition-[transform,color] duration-150 ease-out active:scale-[0.97] disabled:opacity-40 [@media(hover:hover)]:hover:text-ink"
          >
            Limpiar
          </button>
        </span>
      </div>
      {groups.map(({ d, ms }) => (
        <section key={d} aria-label={`Fecha ${d}`} className="grid gap-2">
          {scope === 'todas' && <h3 className="border-b-2 border-ink pb-1.5 font-display text-[20px] font-black uppercase leading-none">Fecha {d}</h3>}
          <ul className="grid gap-2">
            {ms.map((m) => (
              <MatchPicker key={m.id} match={m} pick={picks[m.id]} onPick={(p) => setOne(m.id, p)} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );

  const tablePane = (
    <div className="grid content-start gap-3">
      <Tabs
        tabs={[
          { id: 'posiciones', label: 'Posiciones' },
          { id: 'descenso', label: 'Descenso' },
        ]}
        value={view}
        onChange={(v) => setView(v as typeof view)}
        label="Tabla proyectada"
      />
      <LayoutGroup>{view === 'posiciones' ? <ProjectedStandings rows={projected} /> : <ProjectedRelegation rows={projectedRel} />}</LayoutGroup>
      <p className="text-[12px] text-muted">
        Desempate: puntos, diferencia de gol y goles a favor. El ✓ y la ✗ consideran que los partidos sin simular pueden terminar de cualquier forma.
      </p>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid gap-5">
        <p className="max-w-[680px] text-[15px] text-muted">
          Elige quién gana los partidos que faltan (L local, E empate, V visitante) y mira cómo quedaría la tabla. Ajusta el marcador si quieres
          que cuente la diferencia de gol. Puedes simular una fecha o todas las que quedan.
        </p>

        {/* En celular: una cosa a la vez */}
        <div className="lg:hidden">
          <Tabs
            tabs={[
              { id: 'partidos', label: `Partidos (${done})` },
              { id: 'tabla', label: 'Cómo quedaría' },
            ]}
            value={pane}
            onChange={(v) => setPane(v as typeof pane)}
            label="Simulador"
          />
        </div>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
          <div className={cn(pane !== 'partidos' && 'hidden lg:block')}>{matchesPane}</div>
          <div className={cn('lg:sticky lg:top-[92px]', pane !== 'tabla' && 'hidden lg:block')}>{tablePane}</div>
        </div>
      </div>
    </MotionConfig>
  );
}
