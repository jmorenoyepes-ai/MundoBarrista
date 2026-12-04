import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import type { LineupPlayer, Match, Team } from '@/types/football';
import { footballService } from '@/lib/football-service';
import { teamSwatch } from '@/lib/club-colors';
import { trapoPattern } from '@/lib/kits';
import { popularName } from '@/lib/team-names';
import { isLive } from '@/lib/matchday';
import { cn } from '@/lib/utils';
import { Crest } from '@/components/ds/Crest';
import { Trapo } from '@/components/ds/Trapo';
import { Jersey, MiniJersey } from '@/components/ds/Jersey';
import { MatchRow } from '@/components/ds/Match';
import { FormGuide } from '@/components/ds/Table';

export const dynamic = 'force-dynamic';

type Props = { params: { slug: string } };

const fmt = new Intl.NumberFormat('es-CO');
const avgFmt = new Intl.NumberFormat('es-CO', { minimumFractionDigits: 3, maximumFractionDigits: 3 });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const team = await footballService.getTeamBySlug(params.slug);
  if (!team) return { title: 'Equipo no encontrado · MundoBarrista' };
  return {
    title: `${popularName(team)}: partidos, tabla y plantel · Liga BetPlay 2026 · MundoBarrista`,
    description: `${team.name} en la Liga BetPlay 2026: posición, resultados, próximos partidos, promedio del descenso y plantel.`,
  };
}

function Section({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section aria-label={title} className="grid content-start gap-4">
      <h2 className="flex items-baseline justify-between gap-4 border-b-2 border-ink pb-2 font-display text-[28px] font-black uppercase leading-none">
        {title}
        {aside && <span className="font-sans text-[13px] font-semibold normal-case tracking-normal text-muted">{aside}</span>}
      </h2>
      {children}
    </section>
  );
}

function Stat({ label, value, sub, className }: { label: string; value: React.ReactNode; sub?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('grid content-between gap-2 border-2 border-ink bg-surface p-4', className)}>
      <dt className="text-[12px] font-bold uppercase tracking-[0.08em] text-muted">{label}</dt>
      <dd className="grid gap-1">
        <span className="font-display text-[clamp(38px,6vw,56px)] font-black leading-[0.9]">{value}</span>
        {sub && <span className="text-[13px] text-muted">{sub}</span>}
      </dd>
    </div>
  );
}

const POS_GROUPS: { id: LineupPlayer['position']; label: string }[] = [
  { id: 'G', label: 'Porteros' },
  { id: 'D', label: 'Defensas' },
  { id: 'M', label: 'Volantes' },
  { id: 'F', label: 'Delanteros' },
];

function Squad({ team, squad }: { team: Team; squad: LineupPlayer[] | null }) {
  if (!squad?.length) {
    return (
      <div className="grid gap-2 border-2 border-dashed border-line-strong p-6">
        <p className="font-display text-[22px] font-black uppercase leading-none">Llega con los datos reales</p>
        <p className="text-[15px] text-muted">
          El plantel de {popularName(team)} se carga desde API-Football. Lo activamos cuando conectemos la API; no vamos a inventar
          jugadores.
        </p>
      </div>
    );
  }
  return (
    <div className="grid gap-6">
      {POS_GROUPS.map((g) => {
        const players = squad.filter((p) => p.position === g.id).sort((a, b) => a.number - b.number);
        if (!players.length) return null;
        return (
          <div key={g.id} className="grid gap-2.5">
            <h3 className="text-[13px] font-bold uppercase tracking-[0.08em] text-muted">
              {g.label} · {players.length}
            </h3>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {players.map((p) => (
                <li key={p.id} className="flex items-center gap-3 border border-line bg-surface px-3 py-2.5">
                  <MiniJersey team={team} number={p.number} className="block w-[38px] shrink-0" />
                  <span className="min-w-0">
                    <span className="block truncate text-[15px] font-semibold">{p.name}</span>
                    {p.isCaptain && <span className="text-[12px] font-bold uppercase tracking-[0.06em] text-muted">Capitán</span>}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export default async function TeamPage({ params }: Props) {
  const team = await footballService.getTeamBySlug(params.slug);
  if (!team) notFound();

  const [matches, standings, relegation, reclassification, squad] = await Promise.all([
    footballService.getMatches(),
    footballService.getStandings(),
    footballService.getRelegation(),
    footballService.getReclassification(),
    footballService.getSquad(team.id),
  ]);

  const mine = matches.filter((m) => m.homeTeam.id === team.id || m.awayTeam.id === team.id);
  const past = mine
    .filter((m) => m.status === 'FINISHED' || isLive(m))
    .sort((a, b) => b.dateTime.localeCompare(a.dateTime))
    .slice(0, 5);
  const next = mine
    .filter((m) => m.status === 'SCHEDULED')
    .sort((a, b) => a.dateTime.localeCompare(b.dateTime))
    .slice(0, 5);

  const st = standings.find((s) => s.team.id === team.id);
  const relRanked = [...relegation].sort((a, b) => b.average - a.average);
  const relPos = relRanked.findIndex((r) => r.team.id === team.id);
  const rel = relRanked[relPos];
  const rec = reclassification.find((r) => r.team.id === team.id);
  const CUP = { LIBERTADORES: 'Zona de Libertadores', SUDAMERICANA: 'Zona de Sudamericana', NONE: 'Sin cupo internacional por ahora' } as const;

  const facts = [
    { k: 'Ciudad', v: team.city },
    { k: 'Estadio', v: team.stadium },
    team.stadiumCapacity ? { k: 'Capacidad', v: `${fmt.format(team.stadiumCapacity)} personas` } : null,
    { k: 'Altitud', v: `${fmt.format(team.altitude)} msnm` },
    team.founded ? { k: 'Fundado', v: String(team.founded) } : null,
  ].filter(Boolean) as { k: string; v: string }[];

  return (
    <main className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-10 px-5 pb-12 pt-6 md:px-8">
      <div className="grid gap-5">
        <Link
          href="/equipos"
          className="inline-flex min-h-11 w-fit items-center gap-2 font-display text-[17px] font-extrabold uppercase text-muted transition-colors duration-150 [@media(hover:hover)]:hover:text-ink"
        >
          <ArrowLeft size={18} aria-hidden /> Equipos
        </Link>

        {/* Cabecera: el trapo del club y su camiseta */}
        <header className="grid items-end gap-6 md:grid-cols-[minmax(0,1fr)_260px]">
          <Trapo
            swatch={teamSwatch(team)}
            pattern={trapoPattern(team)}
            band
            hang
            interactive
            className="flex min-h-[240px] flex-col justify-end gap-3 px-5 pt-10 [container-type:inline-size] md:min-h-[300px] md:px-8"
          >
            <Crest team={team} size={72} className="drop-shadow-[0_2px_2px_rgba(0,0,0,0.35)]" />
            <h1 className="font-display text-[clamp(48px,14cqi,128px)] font-black uppercase leading-[0.85]">{popularName(team)}</h1>
            <p className="text-[15px] font-semibold opacity-85">{team.name}</p>
          </Trapo>
          <div className="mx-auto w-[200px] md:w-full">
            <Jersey team={team} name={popularName(team)} pose="showcase" />
          </div>
        </header>

        <dl className="flex flex-wrap gap-x-8 gap-y-3 border-y border-line py-4">
          {facts.map((f) => (
            <div key={f.k} className="grid">
              <dt className="text-[12px] font-bold uppercase tracking-[0.08em] text-muted">{f.k}</dt>
              <dd className="text-[16px] font-semibold">{f.v}</dd>
            </div>
          ))}
        </dl>
      </div>

      {st && (
        <Section title="Temporada 2026-II" aside="Todos contra todos">
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat
              label="Posición"
              value={`${st.position}.º`}
              sub={st.position <= 8 ? 'Hoy entra a cuadrangulares' : `${standings[7].points - st.points} pts del 8.º`}
            />
            <Stat label="Puntos" value={st.points} sub={`${st.played} partidos jugados`} />
            <Stat label="Récord" value={`${st.won}-${st.drawn}-${st.lost}`} sub="Ganados · empatados · perdidos" />
            <Stat
              label="Goles"
              value={`${st.goalsFor}:${st.goalsAgainst}`}
              sub={`Diferencia ${st.goalDifference > 0 ? '+' : ''}${st.goalDifference}`}
            />
            <Stat label="Racha" value={<FormGuide form={st.lastFive} />} sub="Últimos cinco, el más reciente a la derecha" className="col-span-2" />
            {rel && (
              <Stat
                label="Descenso"
                value={avgFmt.format(rel.average)}
                sub={`Puesto ${relPos + 1} de ${relRanked.length} en el promedio${relPos >= relRanked.length - 2 ? ' · zona de descenso' : ''}`}
                className={relPos >= relRanked.length - 2 ? '[&_dd>span:first-child]:text-loss' : undefined}
              />
            )}
            {rec && <Stat label="Reclasificación" value={`${rec.position}.º`} sub={CUP[rec.internationalCup]} />}
          </dl>
        </Section>
      )}

      <div className="grid gap-10 lg:grid-cols-2">
        <Section title="Últimos">
          {past.length ? (
            <div className="grid gap-2.5">{past.map((m: Match) => <MatchRow key={m.id} match={m} dated />)}</div>
          ) : (
            <p className="text-muted">Sin partidos jugados en los datos actuales.</p>
          )}
        </Section>
        <Section title="Próximos">
          {next.length ? (
            <div className="grid gap-2.5">{next.map((m: Match) => <MatchRow key={m.id} match={m} dated />)}</div>
          ) : (
            <p className="text-muted">No hay partidos programados.</p>
          )}
        </Section>
      </div>

      <Section title="Plantel" aside={squad?.length ? `${squad.length} jugadores` : undefined}>
        <Squad team={team} squad={squad} />
      </Section>
    </main>
  );
}
