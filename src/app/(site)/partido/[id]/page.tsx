import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import type { Match, MatchEvent } from '@/types/football';
import { footballService } from '@/lib/football-service';
import { popularName } from '@/lib/team-names';
import { kickoff, Scoreboard } from '@/components/ds/Match';
import { dayLabel } from '@/lib/matchday';
import { BallIcon } from '@/components/match/icons';
import { Timeline } from '@/components/match/Timeline';
import { Lineups } from '@/components/match/Lineups';
import { StatsPanel } from '@/components/match/StatsPanel';
import { HeadToHeadPanel } from '@/components/match/HeadToHeadPanel';
import { MatchTabs } from '@/components/match/MatchTabs';

export const dynamic = 'force-dynamic';

type Props = { params: { id: string } };

async function load(id: string) {
  const n = Number.parseInt(id, 10);
  return Number.isNaN(n) ? null : footballService.getMatchById(n);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load(params.id);
  if (!d) return { title: 'Partido no encontrado · MundoBarrista' };
  const { match: m } = d;
  const played = m.status !== 'SCHEDULED';
  const vs = played
    ? `${popularName(m.homeTeam)} ${m.homeScore}-${m.awayScore} ${popularName(m.awayTeam)}`
    : `${popularName(m.homeTeam)} vs ${popularName(m.awayTeam)}`;
  return {
    title: `${vs} · Fecha ${m.matchday} · MundoBarrista`,
    description: `${vs} por la fecha ${m.matchday} de la Liga BetPlay en el ${m.stadium}: eventos, alineaciones y estadísticas.`,
  };
}

const GOALS = new Set(['GOAL', 'PENALTY_GOAL', 'OWN_GOAL']);

/** Goleadores bajo el marcador: "Morelos 12', Hinestroza 58'" a cada lado. */
function Scorers({ match, events }: { match: Match; events: MatchEvent[] }) {
  const goals = events.filter((e) => GOALS.has(e.type)).sort((a, b) => a.minute - b.minute);
  if (!goals.length) return null;
  const side = (teamId: number) =>
    goals
      .filter((g) => g.teamId === teamId)
      .map((g) => `${g.playerName.split(' ').pop()} ${g.minute}'${g.type === 'PENALTY_GOAL' ? ' (p)' : g.type === 'OWN_GOAL' ? ' (ag)' : ''}`);
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-3 text-[14px] text-muted">
      <p className="text-left">{side(match.homeTeam.id).join(', ')}</p>
      <BallIcon size={16} className="mt-0.5 text-muted" />
      <p className="text-right">{side(match.awayTeam.id).join(', ')}</p>
    </div>
  );
}

export default async function MatchPage({ params }: Props) {
  const detail = await load(params.id);
  if (!detail) notFound();
  const { match, events, stats, lineups, headToHead } = detail;
  const scheduled = match.status === 'SCHEDULED';

  const resumen = scheduled ? (
    <div className="grid gap-2 border-2 border-ink bg-surface p-6">
      <p className="font-display text-[26px] font-black uppercase leading-none">Todavía no empieza</p>
      <p className="text-[16px] text-muted">
        Arranca el {dayLabel(match.dateTime)} a las {kickoff(match.dateTime)} en el {match.stadium}
        {match.tvChannel ? `, por ${match.tvChannel}` : ''}. Aquí verás los goles, tarjetas y cambios minuto a minuto.
      </p>
    </div>
  ) : events.length ? (
    <Timeline match={match} events={events} />
  ) : (
    <p className="border-2 border-dashed border-line-strong p-8 text-center text-muted">Sin eventos por ahora.</p>
  );

  return (
    <main className="mx-auto grid max-w-[960px] grid-cols-[minmax(0,1fr)] gap-6 px-5 pb-12 pt-6 md:px-8">
      <Link
        href="/"
        className="inline-flex min-h-11 w-fit items-center gap-2 font-display text-[17px] font-extrabold uppercase text-muted transition-colors duration-150 [@media(hover:hover)]:hover:text-ink"
      >
        <ArrowLeft size={18} aria-hidden /> Fecha {match.matchday}
      </Link>

      <h1 className="sr-only">
        {popularName(match.homeTeam)} contra {popularName(match.awayTeam)}
      </h1>
      <div className="grid gap-3">
        <Scoreboard match={match} link={false} />
        <Scorers match={match} events={events} />
        <p className="text-[13px] text-muted">
          {dayLabel(match.dateTime).replace(/^./, (c) => c.toUpperCase())} · {kickoff(match.dateTime)}
          {match.referee && <> · Árbitro: {match.referee}</>}
        </p>
      </div>

      <MatchTabs
        panels={{
          resumen,
          alineaciones: <Lineups match={match} lineups={lineups} events={events} />,
          estadisticas: <StatsPanel match={match} stats={stats} />,
          historial: <HeadToHeadPanel match={match} h2h={headToHead} />,
        }}
      />
    </main>
  );
}
