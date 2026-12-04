import Link from 'next/link';
import type { Match } from '@/types/football';
import { matchSwatches } from '@/lib/club-colors';
import { popularName } from '@/lib/team-names';
import { trapoPattern } from '@/lib/kits';
import { cn } from '@/lib/utils';
import { Crest } from './Crest';
import { LiveBadge } from './Brand';
import { Trapo } from './Trapo';

const fmtAlt = new Intl.NumberFormat('es-CO');

export function kickoff(iso: string): string {
  return new Intl.DateTimeFormat('es-CO', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: false,
    timeZone: 'America/Bogota',
  }).format(new Date(iso));
}

function isLive(m: Match) {
  return m.status === 'LIVE' || m.status === 'HALFTIME';
}

function MaybeLink({ href, className, children }: { href?: string; className?: string; children: React.ReactNode }) {
  return href ? (
    <Link href={href} className={className}>
      {children}
    </Link>
  ) : (
    <div className={className}>{children}</div>
  );
}

// --------------------------------------------
// Marcador destacado: dos trapos y el resultado en medio
// --------------------------------------------
export function Scoreboard({ match, link = true }: { match: Match; link?: boolean }) {
  const sw = matchSwatches(match.homeTeam, match.awayTeam);
  const live = isLive(match);
  const played = live || match.status === 'FINISHED';
  // En la ficha del partido no es enlace: se queda quieto y solo ondean los trapos.
  return (
    <MaybeLink
      href={link ? `/partido/${match.id}` : undefined}
      className={cn(
        'trapo-host group block border-2 border-ink bg-surface',
        link &&
          'transition-[transform,box-shadow] duration-150 ease-out active:scale-[0.99] [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:shadow-[0_6px_0_var(--ink)]',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 text-[13px] font-semibold uppercase tracking-[0.06em] text-muted">
        {live ? (
          match.status === 'HALFTIME' ? (
            <span className="bg-ink px-2.5 py-1.5 font-display text-[15px] font-extrabold text-paper">Entretiempo</span>
          ) : (
            <LiveBadge minute={match.minute} />
          )
        ) : (
          <span className="font-display text-[17px] font-extrabold text-ink">
            {match.status === 'FINISHED' ? 'Final' : kickoff(match.dateTime)}
          </span>
        )}
        <span>Fecha {match.matchday}</span>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr]">
        {[
          { team: match.homeTeam, swatch: sw.home, align: 'items-start text-left' },
          null,
          { team: match.awayTeam, swatch: sw.away, align: 'items-end text-right', alt: sw.awayAlt },
        ].map((side, i) =>
          side ? (
            <Trapo
              key={side.team.id}
              swatch={side.swatch}
              pattern={'alt' in side && side.alt ? undefined : trapoPattern(side.team)}
              band
              hang
              interactive
              className={cn('flex min-h-[160px] flex-col justify-end gap-2.5 px-4 pt-7 [container-type:inline-size] md:min-h-[180px]', side.align)}
            >
              <Crest team={side.team} size={44} className="drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]" />
              <span className="whitespace-nowrap font-display text-[clamp(20px,17cqi,60px)] font-black uppercase leading-[0.9]">
                {popularName(side.team)}
              </span>
            </Trapo>
          ) : (
            <div
              key="score"
              className="mb-[12px] flex items-center gap-1.5 bg-ink px-[clamp(12px,3vw,32px)] font-display text-[clamp(52px,11vw,120px)] font-black leading-none text-paper"
              aria-label={played ? `${match.homeScore} a ${match.awayScore}` : 'Por jugar'}
            >
              {played ? (
                <>
                  <span>{match.homeScore}</span>
                  <span className="text-[0.5em] opacity-40" aria-hidden>
                    –
                  </span>
                  <span>{match.awayScore}</span>
                </>
              ) : (
                <span className="text-[0.45em] opacity-70">vs</span>
              )}
            </div>
          ),
        )}
      </div>

      <div className="flex flex-wrap px-4 py-3 text-[13px] font-medium text-muted [&>span:not(:last-child)]:after:mx-2 [&>span:not(:last-child)]:after:opacity-60 [&>span:not(:last-child)]:after:content-['·']">
        <span>{match.stadium}</span>
        <span>{match.city}</span>
        <span>{fmtAlt.format(match.altitude)} msnm</span>
        {match.tvChannel && <span className="font-bold text-ink">{match.tvChannel}</span>}
      </div>
    </MaybeLink>
  );
}

// --------------------------------------------
// Fila compacta para la lista de la fecha
// --------------------------------------------
const shortDate = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', timeZone: 'America/Bogota' });

/** `dated`: muestra el día (para listas que cruzan varias fechas, como la página de un club). */
export function MatchRow({ match, dated = false }: { match: Match; dated?: boolean }) {
  const sw = matchSwatches(match.homeTeam, match.awayTeam);
  const live = isLive(match);
  const played = live || match.status === 'FINISHED';
  const fin = match.status === 'FINISHED';
  const rows = [
    { team: match.homeTeam, score: match.homeScore, color: sw.home.bg, edge: sw.home.needsOutline, lost: fin && match.homeScore < match.awayScore },
    { team: match.awayTeam, score: match.awayScore, color: sw.away.bg, edge: sw.away.needsOutline, lost: fin && match.awayScore < match.homeScore },
  ];
  return (
    <Link
      href={`/partido/${match.id}`}
      className="grid grid-cols-[52px_1fr] items-center gap-x-3 border border-line bg-surface px-3.5 py-3 transition-[transform,border-color] duration-150 ease-out active:scale-[0.98] [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-line-strong"
    >
      <span
        className={cn(
          'row-span-2 inline-flex items-center gap-1.5 text-[13px] font-bold uppercase',
          live ? 'text-live' : 'text-muted',
        )}
      >
        {live ? (
          <>
            <i className="h-2 w-2 rounded-full bg-current motion-safe:animate-[mb-pulse_1.6s_ease-in-out_infinite]" aria-hidden />
            {match.status === 'HALFTIME' ? 'ET' : `${match.minute}'`}
          </>
        ) : fin ? (
          dated ? <span className="grid leading-tight">Final<span className="font-semibold normal-case text-muted">{shortDate.format(new Date(match.dateTime)).replace('.', '').replace(' de ', ' ')}</span></span> : 'Final'
        ) : dated ? (
          <span className="grid leading-tight text-ink">
            <span className="normal-case">{shortDate.format(new Date(match.dateTime)).replace('.', '').replace(' de ', ' ')}</span>
            <span className="font-semibold text-muted">{kickoff(match.dateTime)}</span>
          </span>
        ) : (
          kickoff(match.dateTime)
        )}
      </span>
      <span className="grid gap-1.5">
        {rows.map((r) => (
          <span
            key={r.team.id}
            className={cn('grid grid-cols-[auto_auto_1fr_auto] items-center gap-2.5 text-[16px] font-semibold', r.lost && 'text-muted')}
          >
            <i
              aria-hidden
              className="h-[22px] w-1.5"
              style={{ background: r.color, boxShadow: r.edge ? 'inset 0 0 0 1px var(--line-strong)' : undefined }}
            />
            <Crest team={r.team} size={22} />
            <span className="truncate">{popularName(r.team)}</span>
            <b className="min-w-[1ch] text-right font-display text-[20px] font-extrabold">{played ? r.score : ''}</b>
          </span>
        ))}
      </span>
      {match.tvChannel && <span className="col-start-2 mt-1 text-[12px] text-muted">{match.tvChannel}</span>}
    </Link>
  );
}
