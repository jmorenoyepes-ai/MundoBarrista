import type { ReclassificationItem, RelegationItem } from '@/types/football';
import { teamSwatch } from '@/lib/club-colors';
import { popularName } from '@/lib/team-names';
import { cn } from '@/lib/utils';
import { Crest } from '@/components/ds/Crest';
import { CupEmblem } from '@/components/ds/League';

const avgFmt = new Intl.NumberFormat('es-CO', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const sign = (n: number) => (n > 0 ? `+${n}` : String(n));

function TeamCell({ team }: { team: ReclassificationItem['team'] }) {
  const sw = teamSwatch(team);
  return (
    <th scope="row" className="text-left font-semibold">
      <span className="flex items-center gap-2 whitespace-nowrap">
        <i aria-hidden className="h-5 w-1.5 shrink-0" style={{ background: sw.bg, boxShadow: sw.needsOutline ? 'inset 0 0 0 1px var(--line-strong)' : undefined }} />
        <Crest team={team} size={20} />
        {popularName(team)}
      </span>
    </th>
  );
}

const head = 'text-[11px] font-bold uppercase tracking-[0.08em] text-muted [&>th]:border-b [&>th]:border-line [&>th]:px-1.5 [&>th]:py-2.5';
const row = 'text-center [&>*]:border-b [&>*]:border-line [&>*]:px-1.5 [&>*]:py-2';
const cut = '[&>*]:border-b-2 [&>*]:border-b-ink';

const CUP = {
  LIBERTADORES: { label: 'Libertadores', bar: 'bg-[#b8913a]' },
  SUDAMERICANA: { label: 'Sudamericana', bar: 'bg-[#9aa0a6]' },
  NONE: { label: '', bar: '' },
} as const;

/** Reclasificación: suma del año; da los cupos a copas internacionales. */
export function ReclassificationTable({ rows }: { rows: ReclassificationItem[] }) {
  return (
    <div className="grid gap-3">
      <p className="max-w-[640px] text-[15px] text-muted">
        Suma los puntos de los dos torneos del año. Los mejores ubicados que no sean campeones se llevan los cupos a la Copa Libertadores y a
        la Sudamericana.
      </p>
      <div className="overflow-x-auto border-2 border-ink bg-surface">
        <table className="w-full border-collapse text-[15px]">
          <caption className="sr-only">Reclasificación 2026</caption>
          <thead>
            <tr className={head}>
              <th className="w-9" scope="col">#</th>
              <th className="text-left" scope="col">Equipo</th>
              <th scope="col" title="Partidos jugados">PJ</th>
              <th className="hidden md:table-cell" scope="col" title="Ganados">G</th>
              <th className="hidden md:table-cell" scope="col" title="Empatados">E</th>
              <th className="hidden md:table-cell" scope="col" title="Perdidos">P</th>
              <th scope="col" title="Diferencia de gol">DG</th>
              <th scope="col" title="Puntos">Pts</th>
              <th className="pr-3 text-right" scope="col">Copa</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const cup = CUP[r.internationalCup];
              const next = rows[i + 1];
              return (
                <tr key={r.team.id} className={cn(row, next && next.internationalCup !== r.internationalCup && cut)}>
                  <td className="relative w-9 font-bold text-muted">
                    {cup.bar && <i aria-hidden className={cn('absolute inset-y-1 left-0 w-1', cup.bar)} />}
                    {r.position}
                  </td>
                  <TeamCell team={r.team} />
                  <td>{r.played}</td>
                  <td className="hidden md:table-cell">{r.won}</td>
                  <td className="hidden md:table-cell">{r.drawn}</td>
                  <td className="hidden md:table-cell">{r.lost}</td>
                  <td>{sign(r.goalDifference)}</td>
                  <td className="font-display text-[18px] font-extrabold">{r.points}</td>
                  <td className="pr-3">
                    {cup.label && (
                      <span className="flex items-center justify-end gap-2 text-[13px] font-semibold">
                        <span className="hidden sm:inline">{cup.label}</span>
                        <CupEmblem cup={r.internationalCup} size={26} />
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line px-3 py-2.5 text-[12px] text-muted">
          <span className="inline-flex items-center gap-2"><CupEmblem cup="LIBERTADORES" size={20} /> Copa Libertadores</span>
          <span className="inline-flex items-center gap-2"><CupEmblem cup="SUDAMERICANA" size={20} /> Copa Sudamericana</span>
        </p>
      </div>
    </div>
  );
}

/** Promedio del descenso: puntos de las últimas tres temporadas sobre partidos jugados. */
export function RelegationTable({ rows }: { rows: RelegationItem[] }) {
  // Se ordena por promedio y se muestra de abajo hacia arriba: primero los que están en zona de descenso
  const ranked = [...rows].sort((a, b) => b.average - a.average);
  const shown = [...ranked].reverse();
  const total = ranked.length;
  const years = ranked[0]?.records.map((r) => r.year) ?? [];
  return (
    <div className="grid gap-3">
      <p className="max-w-[640px] text-[15px] text-muted">
        Puntos de las últimas tres temporadas divididos por los partidos jugados. Los dos peores promedios bajan a la B al final del año. La tabla va de los últimos hacia arriba.
      </p>
      <div className="overflow-x-auto border-2 border-ink bg-surface">
        <table className="w-full border-collapse text-[15px]">
          <caption className="sr-only">Promedio del descenso</caption>
          <thead>
            <tr className={head}>
              <th className="w-9" scope="col">#</th>
              <th className="text-left" scope="col">Equipo</th>
              {years.map((y) => (
                <th key={y} className="hidden md:table-cell" scope="col" title={`Puntos ${y}`}>{y}</th>
              ))}
              <th scope="col" title="Partidos jugados">PJ</th>
              <th scope="col" title="Puntos">Pts</th>
              <th className="pr-3 text-right" scope="col" title="Promedio">Prom.</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r, i) => {
              const zone = i < 2;
              return (
                <tr key={r.team.id} className={cn(row, i === 1 && cut)}>
                  <td className="relative w-9 font-bold text-muted">
                    {zone && <i aria-hidden className="absolute inset-y-1 left-0 w-1 bg-loss" />}
                    {total - i}
                  </td>
                  <TeamCell team={r.team} />
                  {years.map((y) => (
                    <td key={y} className="hidden md:table-cell">{r.records.find((x) => x.year === y)?.points ?? '–'}</td>
                  ))}
                  <td>{r.totalPlayed}</td>
                  <td>{r.totalPoints}</td>
                  <td className={cn('pr-3 text-right font-display text-[18px] font-extrabold', zone && 'text-loss')}>{avgFmt.format(r.average)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line px-3 py-2.5 text-[12px] text-muted">
          <span className="inline-flex items-center gap-2"><i className="h-3 w-1 bg-loss" aria-hidden /> Descenso a la B</span>
        </p>
      </div>
    </div>
  );
}
