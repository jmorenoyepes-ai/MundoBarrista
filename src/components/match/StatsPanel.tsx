import type { Match, MatchStats, TeamStats } from '@/types/football';
import { matchSwatches, type ClubSwatch } from '@/lib/club-colors';
import { cn } from '@/lib/utils';

const ROWS: { key: keyof TeamStats; label: string; pct?: boolean; lowerIsBetter?: boolean }[] = [
  { key: 'totalShots', label: 'Remates' },
  { key: 'shotsOnTarget', label: 'Remates al arco' },
  { key: 'corners', label: 'Tiros de esquina' },
  { key: 'passes', label: 'Pases' },
  { key: 'passAccuracy', label: 'Precisión de pases', pct: true },
  { key: 'fouls', label: 'Faltas', lowerIsBetter: true },
  { key: 'offsides', label: 'Fuera de lugar', lowerIsBetter: true },
  { key: 'yellowCards', label: 'Amarillas', lowerIsBetter: true },
  { key: 'redCards', label: 'Rojas', lowerIsBetter: true },
];

const fmt = (v: number, pct?: boolean) => (pct ? `${Math.round(v)}%` : String(v));
const edge = (sw: ClubSwatch) => (sw.needsOutline ? 'inset 0 0 0 1px var(--line-strong)' : undefined);

/** Barras enfrentadas con los colores de cada club; el que lleva ventaja va en negrita. */
export function StatsPanel({ match, stats }: { match: Match; stats?: MatchStats }) {
  if (!stats) {
    return <p className="border-2 border-dashed border-line-strong p-8 text-center text-muted">Las estadísticas aparecen cuando empiece el partido.</p>;
  }
  const sw = matchSwatches(match.homeTeam, match.awayTeam);
  const hp = Math.round(stats.home.possession);
  return (
    <div className="grid gap-6 border-2 border-ink bg-surface p-4 sm:p-6">
      <section aria-label="Posesión" className="grid gap-2">
        <div className="flex items-end justify-between font-display font-black leading-none">
          <span className="text-[40px]">{hp}%</span>
          <span className="pb-1 text-[14px] font-extrabold uppercase tracking-[0.06em] text-muted">Posesión</span>
          <span className="text-[40px]">{100 - hp}%</span>
        </div>
        <div className="flex h-4 gap-1" aria-hidden>
          <i className="block" style={{ width: `${hp}%`, background: sw.home.bg, boxShadow: edge(sw.home) }} />
          <i className="block flex-1" style={{ background: sw.away.bg, boxShadow: edge(sw.away) }} />
        </div>
      </section>
      <dl className="grid gap-4">
        {ROWS.map(({ key, label, pct, lowerIsBetter }) => {
          const h = stats.home[key];
          const a = stats.away[key];
          const max = pct ? 100 : Math.max(h, a, 1);
          const homeLeads = lowerIsBetter ? h < a : h > a;
          const awayLeads = lowerIsBetter ? a < h : a > h;
          return (
            <div key={key} className="grid gap-1.5">
              <div className="grid grid-cols-[3ch_1fr_3ch] items-baseline gap-2 text-[15px]">
                <span className={cn('font-display text-[20px]', homeLeads ? 'font-black' : 'font-semibold text-muted')}>{fmt(h, pct)}</span>
                <dt className="text-center font-semibold text-muted">{label}</dt>
                <dd className={cn('text-right font-display text-[20px]', awayLeads ? 'font-black' : 'font-semibold text-muted')}>{fmt(a, pct)}</dd>
              </div>
              <div className="grid grid-cols-2 gap-1" aria-hidden>
                <div className="flex h-2 justify-end bg-surface-2">
                  <i className="block" style={{ width: `${(h / max) * 100}%`, background: sw.home.bg, boxShadow: edge(sw.home) }} />
                </div>
                <div className="flex h-2 bg-surface-2">
                  <i className="block" style={{ width: `${(a / max) * 100}%`, background: sw.away.bg, boxShadow: edge(sw.away) }} />
                </div>
              </div>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
