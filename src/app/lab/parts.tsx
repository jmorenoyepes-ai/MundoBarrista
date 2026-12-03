import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { Match, MatchEvent, StandingItem, Team } from '@/types/football';
import { matchSwatches, teamSwatch, type ClubSwatch } from '@/lib/club-colors';
import { popularName } from '@/lib/team-names';
import s from './lab.module.css';

export type Direction = 'trapo' | 'muro' | 'tv';

function clubVars(sw: ClubSwatch): CSSProperties {
  return {
    '--club': sw.bg,
    '--club-ink': sw.ink,
    '--club-edge': sw.needsOutline ? 'var(--line-strong)' : sw.bg,
  } as CSSProperties;
}

function kickoff(iso: string): string {
  return new Intl.DateTimeFormat('es-CO', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: false,
    timeZone: 'America/Bogota',
  }).format(new Date(iso));
}

// --------------------------------------------
// Logos (uno por dirección)
// --------------------------------------------
export function Logo({ dir }: { dir: Direction }) {
  if (dir === 'trapo') {
    return (
      <span className={s.logoTrapo} aria-label="MundoBarrista">
        <span className={s.fringe} aria-hidden />
        <span className={s.logoTrapoBand}>MundoBarrista</span>
        <span className={s.fringe} aria-hidden />
      </span>
    );
  }
  if (dir === 'muro') {
    return (
      <span className={s.logoMuro} aria-label="MundoBarrista">
        <span>Mundo</span>
        <span>Barrista</span>
      </span>
    );
  }
  return (
    <span className={s.logoTv} aria-label="MundoBarrista">
      <span className={s.logoTvMark} aria-hidden>
        <span>MB</span>
      </span>
      <span className={s.logoTvWord}>
        MundoBarrista<i className={s.logoTvDot} aria-hidden />
      </span>
    </span>
  );
}

// --------------------------------------------
// Escudo provisional (monograma con los colores del club).
// Se reemplaza por el escudo oficial en la Fase 1.
// --------------------------------------------
export function Crest({ team, size = 40 }: { team: Team; size?: number }) {
  const id = `c-${team.id}-${size}`;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={s.crest} role="img" aria-label={team.name}>
      <defs>
        <clipPath id={id}>
          <path d="M20 2 L36 7 V20 C36 29 29 35 20 38 C11 35 4 29 4 20 V7 Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect width="40" height="40" fill={team.primaryColor} />
        <path d="M0 26 L40 14 V22 L0 34 Z" fill={team.secondaryColor} />
      </g>
      <path
        d="M20 2 L36 7 V20 C36 29 29 35 20 38 C11 35 4 29 4 20 V7 Z"
        fill="none"
        stroke="rgba(0,0,0,.25)"
        strokeWidth="1"
      />
      {size >= 28 && (
      <text
        x="20"
        y="19"
        textAnchor="middle"
        fontSize="8"
        fontWeight="800"
        fontFamily="system-ui, sans-serif"
        fill={teamSwatch(team).ink}
      >
        {team.shortName}
      </text>
      )}
    </svg>
  );
}

function LiveTag({ minute }: { minute?: number }) {
  return (
    <span className={s.live}>
      <i className={s.liveDot} aria-hidden />
      En vivo <b>{minute}&apos;</b>
    </span>
  );
}

// --------------------------------------------
// Partido destacado
// --------------------------------------------
export function FeaturedMatch({ match, dir }: { match: Match; dir: Direction }) {
  const sw = matchSwatches(match.homeTeam, match.awayTeam);
  const alt = new Intl.NumberFormat('es-CO').format(match.altitude);
  return (
    <Link href={`/partido/${match.id}`} className={s.featured} data-dir={dir}>
      <div className={s.featuredMeta}>
        <LiveTag minute={match.minute} />
        <span>Fecha {match.matchday} · Todos contra todos</span>
      </div>
      <div className={s.board}>
        <div className={`${s.side} ${s.sideHome}`} style={clubVars(sw.home)}>
          <Crest team={match.homeTeam} size={dir === 'tv' ? 56 : 48} />
          <span className={s.teamName}>{popularName(match.homeTeam)}</span>
        </div>
        <div className={s.score} aria-label={`${match.homeScore} a ${match.awayScore}`}>
          <span>{match.homeScore}</span>
          <span className={s.scoreSep} aria-hidden>
            –
          </span>
          <span>{match.awayScore}</span>
        </div>
        <div className={`${s.side} ${s.sideAway}`} style={clubVars(sw.away)}>
          <Crest team={match.awayTeam} size={dir === 'tv' ? 56 : 48} />
          <span className={s.teamName}>{popularName(match.awayTeam)}</span>
        </div>
      </div>
      <div className={s.venue}>
        <span>{match.stadium}</span>
        <span>{match.city}</span>
        <span>{alt} msnm</span>
        {match.tvChannel && <span className={s.channel}>{match.tvChannel}</span>}
      </div>
    </Link>
  );
}

// --------------------------------------------
// Fila compacta de partido (lista de la jornada)
// --------------------------------------------
export function MatchRow({ match }: { match: Match }) {
  const sw = matchSwatches(match.homeTeam, match.awayTeam);
  const live = match.status === 'LIVE' || match.status === 'HALFTIME';
  const played = live || match.status === 'FINISHED';
  const homeWon = match.status === 'FINISHED' && match.homeScore > match.awayScore;
  const awayWon = match.status === 'FINISHED' && match.awayScore > match.homeScore;
  return (
    <Link href={`/partido/${match.id}`} className={s.row} data-live={live || undefined}>
      <span className={s.rowStatus}>
        {live ? (
          <>
            <i className={s.liveDot} aria-hidden />
            {match.minute}&apos;
          </>
        ) : match.status === 'FINISHED' ? (
          'Final'
        ) : (
          kickoff(match.dateTime)
        )}
      </span>
      <span className={s.rowTeams}>
        {[
          { team: match.homeTeam, score: match.homeScore, sw: sw.home, won: homeWon, lost: awayWon },
          { team: match.awayTeam, score: match.awayScore, sw: sw.away, won: awayWon, lost: homeWon },
        ].map(({ team, score, sw: c, won, lost }) => (
          <span key={team.id} className={s.rowTeam} style={clubVars(c)} data-lost={lost || undefined}>
            <i className={s.tab} aria-hidden />
            <Crest team={team} size={22} />
            <span className={s.rowName}>{popularName(team)}</span>
            <b className={s.rowScore} data-won={won || undefined}>
              {played ? score : ''}
            </b>
          </span>
        ))}
      </span>
      <span className={s.rowTv}>{match.tvChannel}</span>
    </Link>
  );
}

// --------------------------------------------
// Momento de gol (vista previa estática)
// --------------------------------------------
export function GoalMoment({ match, event, dir }: { match: Match; event: MatchEvent; dir: Direction }) {
  const team = event.teamId === match.homeTeam.id ? match.homeTeam : match.awayTeam;
  return (
    <div className={s.goal} style={clubVars(teamSwatch(team))} data-dir={dir}>
      <span className={s.goalWord}>{dir === 'trapo' ? '¡Gooool!' : 'Gol'}</span>
      <span className={s.goalInfo}>
        <b>
          {popularName(match.homeTeam)} {match.homeScore}–{match.awayScore} {popularName(match.awayTeam)}
        </b>
        <span>
          {event.minute}&apos; · {event.playerName}
        </span>
      </span>
    </div>
  );
}

// --------------------------------------------
// Tabla de posiciones (resumen)
// --------------------------------------------
const FORM_LABEL = { W: 'G', D: 'E', L: 'P' } as const;

export function MiniTable({ rows }: { rows: StandingItem[] }) {
  return (
    <div className={s.tableWrap}>
      <table className={s.table}>
        <thead>
          <tr>
            <th className={s.cPos}>#</th>
            <th className={s.cTeam}>Equipo</th>
            <th>PJ</th>
            <th>DG</th>
            <th>Pts</th>
            <th className={s.cForm}>Racha</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.team.id} style={clubVars(teamSwatch(r.team))} data-cut={r.position === 8 || undefined}>
              <td className={s.cPos}>{r.position}</td>
              <td className={s.cTeam}>
                <span className={s.tableTeam}>
                  <i className={s.tab} aria-hidden />
                  <Crest team={r.team} size={20} />
                  {popularName(r.team)}
                </span>
              </td>
              <td>{r.played}</td>
              <td>{r.goalDifference > 0 ? `+${r.goalDifference}` : r.goalDifference}</td>
              <td className={s.cPts}>{r.points}</td>
              <td className={s.cForm}>
                <span className={s.form}>
                  {r.lastFive.map((f, i) => (
                    <i key={i} data-r={f} title={FORM_LABEL[f]}>
                      {FORM_LABEL[f]}
                    </i>
                  ))}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={s.tableNote}>
        <i aria-hidden /> Del 1 al 8 clasifican a cuadrangulares
      </p>
    </div>
  );
}
