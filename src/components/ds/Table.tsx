import type { StandingItem } from '@/types/football';
import { teamSwatch } from '@/lib/club-colors';
import { popularName } from '@/lib/team-names';
import { cn } from '@/lib/utils';
import { Crest } from './Crest';

const FORM = { W: { l: 'G', t: 'Ganó', c: 'bg-win' }, D: { l: 'E', t: 'Empató', c: 'bg-draw' }, L: { l: 'P', t: 'Perdió', c: 'bg-loss' } } as const;

/** Racha: últimos cinco resultados, el más reciente a la derecha. */
export function FormGuide({ form }: { form: ('W' | 'D' | 'L')[] }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`Racha: ${form.map((f) => FORM[f].t).join(', ')}`}>
      {form.map((f, i) => (
        <i
          key={i}
          aria-hidden
          className={cn('grid h-[18px] w-[18px] place-items-center text-[10px] font-bold not-italic text-white', FORM[f].c)}
        >
          {FORM[f].l}
        </i>
      ))}
    </span>
  );
}

export type Zone = 'qualify' | 'relegation' | null;

/** Tabla de posiciones. `zoneOf` decide la franja de cada fila. */
export function StandingsTable({
  rows,
  zoneOf = (r) => (r.isQualificationZone ? 'qualify' : null),
  caption,
  full = false,
}: {
  rows: StandingItem[];
  zoneOf?: (r: StandingItem) => Zone;
  caption?: string;
  /** Muestra G, E, P, GF y GC desde tableta en adelante */
  full?: boolean;
}) {
  const extra = full ? 'hidden md:table-cell' : 'hidden';
  return (
    <div className="overflow-x-auto border-2 border-ink bg-surface">
      <table className="w-full border-collapse text-[15px]">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted [&>th]:border-b [&>th]:border-line [&>th]:px-1.5 [&>th]:py-2.5">
            <th className="w-9" scope="col">#</th>
            <th className="text-left" scope="col">Equipo</th>
            <th scope="col" title="Partidos jugados">PJ</th>
            <th className={extra} scope="col" title="Ganados">G</th>
            <th className={extra} scope="col" title="Empatados">E</th>
            <th className={extra} scope="col" title="Perdidos">P</th>
            <th className={extra} scope="col" title="Goles a favor">GF</th>
            <th className={extra} scope="col" title="Goles en contra">GC</th>
            <th scope="col" title="Diferencia de gol">DG</th>
            <th scope="col" title="Puntos">Pts</th>
            <th className="hidden pr-3 sm:table-cell" scope="col">Racha</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const zone = zoneOf(r);
            const nextZone = rows[i + 1] ? zoneOf(rows[i + 1]) : zone;
            const sw = teamSwatch(r.team);
            return (
              <tr
                key={r.team.id}
                className={cn(
                  'text-center [&>*]:border-b [&>*]:border-line [&>*]:px-1.5 [&>*]:py-2',
                  zone !== nextZone && i < rows.length - 1 && '[&>*]:border-b-2 [&>*]:border-b-ink',
                )}
              >
                <td className="relative font-bold text-muted">
                  {zone && (
                    <i
                      aria-hidden
                      className={cn('absolute inset-y-1 left-0 w-1', zone === 'qualify' ? 'bg-win' : 'bg-loss')}
                    />
                  )}
                  {r.position}
                </td>
                <th scope="row" className="text-left font-semibold">
                  <span className="flex items-center gap-2 whitespace-nowrap">
                    <i
                      aria-hidden
                      className="h-5 w-1.5 shrink-0"
                      style={{ background: sw.bg, boxShadow: sw.needsOutline ? 'inset 0 0 0 1px var(--line-strong)' : undefined }}
                    />
                    <Crest team={r.team} size={20} />
                    {popularName(r.team)}
                  </span>
                </th>
                <td>{r.played}</td>
                <td className={extra}>{r.won}</td>
                <td className={extra}>{r.drawn}</td>
                <td className={extra}>{r.lost}</td>
                <td className={extra}>{r.goalsFor}</td>
                <td className={extra}>{r.goalsAgainst}</td>
                <td>{r.goalDifference > 0 ? `+${r.goalDifference}` : r.goalDifference}</td>
                <td className="font-display text-[18px] font-extrabold">{r.points}</td>
                <td className="hidden pr-3 sm:table-cell">
                  <FormGuide form={r.lastFive} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line px-3 py-2.5 text-[12px] text-muted">
        <span className="inline-flex items-center gap-2">
          <i className="h-3 w-1 bg-win" aria-hidden /> Cuadrangulares (1.º a 8.º)
        </span>
      </p>
    </div>
  );
}
