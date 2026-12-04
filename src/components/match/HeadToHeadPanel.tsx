import type { HeadToHead, Match } from '@/types/football';
import { matchSwatches } from '@/lib/club-colors';
import { popularName } from '@/lib/team-names';
import { Crest } from '@/components/ds/Crest';
import { FormGuide } from '@/components/ds/Table';

const dateFmt = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Bogota' });

export function HeadToHeadPanel({ match, h2h }: { match: Match; h2h?: HeadToHead }) {
  if (!h2h) {
    return <p className="border-2 border-dashed border-line-strong p-8 text-center text-muted">No hay historial disponible.</p>;
  }
  const sw = matchSwatches(match.homeTeam, match.awayTeam);
  const { homeWins, draws, awayWins, totalMatches } = h2h.summary;
  const seg = [
    { n: homeWins, label: `Gana ${popularName(match.homeTeam)}`, bg: sw.home.bg, edge: sw.home.needsOutline },
    { n: draws, label: 'Empates', bg: 'var(--draw)', edge: false },
    { n: awayWins, label: `Gana ${popularName(match.awayTeam)}`, bg: sw.away.bg, edge: sw.away.needsOutline },
  ];
  return (
    <div className="grid gap-5">
      <section aria-label="Resumen del historial" className="grid gap-4 border-2 border-ink bg-surface p-4 sm:p-6">
        <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-muted">{totalMatches} partidos entre los dos</p>
        <div className="grid grid-cols-3 gap-2 text-center">
          {seg.map((s) => (
            <div key={s.label} className="grid gap-1">
              <span className="font-display text-[clamp(40px,8vw,64px)] font-black leading-none">{s.n}</span>
              <span className="text-[13px] font-semibold text-muted">{s.label}</span>
            </div>
          ))}
        </div>
        <div className="flex h-3 gap-1" aria-hidden>
          {seg.map((s) => (
            <i
              key={s.label}
              className="block"
              style={{ flex: Math.max(s.n, 0.0001), background: s.bg, boxShadow: s.edge ? 'inset 0 0 0 1px var(--line-strong)' : undefined }}
            />
          ))}
        </div>
      </section>

      <section aria-label="Cómo llegan" className="grid gap-3 border-2 border-ink bg-surface p-4 sm:grid-cols-2 sm:p-6">
        {[
          { team: match.homeTeam, form: h2h.homeForm },
          { team: match.awayTeam, form: h2h.awayForm },
        ].map(({ team, form }) => (
          <div key={team.id} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2.5 font-display text-[20px] font-black uppercase leading-none">
              <Crest team={team} size={26} />
              {popularName(team)}
            </span>
            <FormGuide form={form} />
          </div>
        ))}
        <p className="text-[13px] text-muted sm:col-span-2">Últimos cinco partidos de cada uno, del más viejo al más reciente.</p>
      </section>

      {h2h.recentMatches.length > 0 && (
        <section aria-label="Últimos enfrentamientos" className="border-2 border-ink bg-surface">
          <h3 className="border-b border-line px-4 py-3 font-display text-[20px] font-black uppercase leading-none">Últimos cruces</h3>
          <ul>
            {h2h.recentMatches.map((m) => (
              <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 border-b border-line px-4 py-3 last:border-b-0">
                <span className="truncate text-right font-semibold">{m.homeTeamName}</span>
                <span className="bg-ink px-2.5 py-1 font-display text-[18px] font-black leading-none text-paper">
                  {m.homeScore}-{m.awayScore}
                </span>
                <span className="truncate font-semibold">{m.awayTeamName}</span>
                <span className="col-span-3 text-center text-[12px] text-muted">
                  {dateFmt.format(new Date(`${m.date}T12:00:00-05:00`))} · {m.stadium}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
