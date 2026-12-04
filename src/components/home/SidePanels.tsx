import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { RelegationItem, StandingItem } from '@/types/football';
import { teamSwatch } from '@/lib/club-colors';
import { popularName } from '@/lib/team-names';
import { cn } from '@/lib/utils';
import { Crest } from '@/components/ds/Crest';

function Panel({ title, href, cta, children }: { title: string; href: string; cta: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="border-2 border-ink bg-surface">
      <h2 className="border-b border-line px-4 pb-2.5 pt-3.5 font-display text-[22px] font-black uppercase leading-none">{title}</h2>
      {children}
      <Link
        href={href}
        className="group flex min-h-11 items-center justify-between border-t border-line px-4 text-[14px] font-bold uppercase tracking-[0.04em] transition-colors duration-150 active:bg-surface-2 [@media(hover:hover)]:hover:bg-surface-2"
      >
        {cta}
        <ArrowRight size={16} aria-hidden className="transition-transform duration-150 ease-out [@media(hover:hover)]:group-hover:translate-x-0.5" />
      </Link>
    </section>
  );
}

function Row({
  pos,
  team,
  value,
  zone,
  cut,
}: {
  pos: number;
  team: StandingItem['team'];
  value: string;
  zone: 'qualify' | 'relegation' | null;
  cut?: boolean;
}) {
  const sw = teamSwatch(team);
  return (
    <li
      className={cn(
        'relative grid grid-cols-[24px_6px_22px_1fr_auto] items-center gap-2.5 py-2 pl-4 pr-4 text-[15px]',
        cut ? 'border-b-2 border-b-ink' : 'border-b border-line last:border-b-0',
      )}
    >
      {zone && <i aria-hidden className={cn('absolute inset-y-0 left-0 w-1', zone === 'qualify' ? 'bg-win' : 'bg-loss')} />}
      <span className="font-display text-[17px] font-extrabold text-muted">{pos}</span>
      <i aria-hidden className="h-[18px] w-1.5" style={{ background: sw.bg, boxShadow: sw.needsOutline ? 'inset 0 0 0 1px var(--line-strong)' : undefined }} />
      <Crest team={team} size={22} />
      <span className="truncate font-semibold">{popularName(team)}</span>
      <b className="font-display text-[19px] font-extrabold">{value}</b>
    </li>
  );
}

/** Los ocho que hoy entrarían a cuadrangulares. */
export function MiniStandings({ rows }: { rows: StandingItem[] }) {
  const top = rows.slice(0, 8);
  return (
    <Panel title="Los 8" href="/tablas" cta="Tabla completa">
      <p className="px-4 pt-2 text-[13px] text-muted">Hoy clasificarían a cuadrangulares.</p>
      <ol className="pt-1">
        {top.map((r) => (
          <Row key={r.team.id} pos={r.position} team={r.team} value={`${r.points}`} zone="qualify" />
        ))}
      </ol>
    </Panel>
  );
}

const avg = new Intl.NumberFormat('es-CO', { minimumFractionDigits: 3, maximumFractionDigits: 3 });

/** Los cuatro más comprometidos en el promedio; los dos últimos van a la B. */
export function MiniRelegation({ rows }: { rows: RelegationItem[] }) {
  // Se ordena por el promedio mismo (no por la posición que traiga la fuente) y los dos últimos son la zona.
  const ranked = [...rows].sort((a, b) => b.average - a.average).map((r, i, all) => ({ ...r, position: i + 1, isRelegationZone: i >= all.length - 2 }));
  const bottom = ranked.slice(-4).reverse(); // el último arriba
  return (
    <Panel title="Descenso" href="/tablas?vista=descenso" cta="Promedio completo">
      <p className="px-4 pt-2 text-[13px] text-muted">Promedio de puntos por partido. Los dos últimos bajan.</p>
      <ol className="pt-1">
        {bottom.map((r, i) => (
          <Row
            key={r.team.id}
            pos={r.position}
            team={r.team}
            value={avg.format(r.average)}
            zone={r.isRelegationZone ? 'relegation' : null}
            cut={r.isRelegationZone && !bottom[i + 1]?.isRelegationZone}
          />
        ))}
      </ol>
    </Panel>
  );
}
