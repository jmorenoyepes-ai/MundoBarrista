import type { Metadata } from 'next';
import Link from 'next/link';
import { Archivo, Barlow, Big_Shoulders_Display, Big_Shoulders_Stencil_Display, Saira } from 'next/font/google';
import { MOCK_MATCHES_JORNADA_10, MOCK_MATCH_DETAIL_NACIONAL_MILLOS, MOCK_STANDINGS } from '@/mocks/betplay-data';
import { FeaturedMatch, GoalMoment, Logo, MatchRow, MiniTable, type Direction } from './parts';
import s from './lab.module.css';

// Fase 0 · laboratorio de dirección visual. Página interna, no indexable.
export const metadata: Metadata = {
  title: 'Laboratorio de diseño · MundoBarrista',
  robots: { index: false, follow: false },
};

const shoulders = Big_Shoulders_Display({ subsets: ['latin'], variable: '--f-shoulders' });
const stencil = Big_Shoulders_Stencil_Display({ subsets: ['latin'], variable: '--f-stencil' });
const barlow = Barlow({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--f-barlow' });
const saira = Saira({ subsets: ['latin'], axes: ['wdth'], style: ['normal', 'italic'], variable: '--f-saira' });
const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--f-archivo' });

const DIRECTIONS: { id: Direction; name: string; idea: string; fonts: string }[] = [
  {
    id: 'trapo',
    name: 'A · Trapo',
    idea: 'La bandera y la bufanda de la barra: bloques sólidos del color del club, rayas de tela, letras de pancarta.',
    fonts: 'Big Shoulders Display + Barlow',
  },
  {
    id: 'muro',
    name: 'B · Muro',
    idea: 'El esténcil en la pared del barrio: concreto, letras caladas, cinta amarilla, bordes de afiche arrancado.',
    fonts: 'Big Shoulders Stencil + Archivo',
  },
  {
    id: 'tv',
    name: 'C · Transmisión',
    idea: 'El gráfico de la transmisión: marcador inclinado, letras condensadas en cursiva, franjas tipo "lower third".',
    fonts: 'Saira (condensada) + Saira',
  },
];

type Search = { d?: string; t?: string };

export default function LabPage({ searchParams }: { searchParams: Search }) {
  const dir: Direction = (['trapo', 'muro', 'tv'] as const).find((d) => d === searchParams.d) ?? 'trapo';
  const theme = searchParams.t === 'dark' ? 'dark' : 'light';
  const info = DIRECTIONS.find((d) => d.id === dir)!;

  const matches = MOCK_MATCHES_JORNADA_10;
  const featured = matches.find((m) => m.status === 'LIVE')!;
  const others = [
    matches.find((m) => m.status === 'LIVE' && m.id !== featured.id),
    ...matches.filter((m) => m.status === 'FINISHED').slice(0, 2),
    ...matches.filter((m) => m.status === 'SCHEDULED').slice(0, 1),
  ].filter(Boolean) as typeof matches;
  const lastGoal = [...MOCK_MATCH_DETAIL_NACIONAL_MILLOS.events].reverse().find((e) => e.type === 'GOAL')!;
  const href = (d: Direction, t: string) => `/lab?d=${d}&t=${t}`;

  return (
    <div className={[shoulders.variable, stencil.variable, barlow.variable, saira.variable, archivo.variable].join(' ')}>
      {/* Barra del laboratorio (no es parte del diseño) */}
      <nav className={s.labBar} aria-label="Propuestas">
        <span className={s.labTitle}>Fase 0 · Laboratorio</span>
        <span className={s.labGroup}>
          {DIRECTIONS.map((d) => (
            <Link key={d.id} href={href(d.id, theme)} aria-current={d.id === dir ? 'page' : undefined}>
              {d.name}
            </Link>
          ))}
        </span>
        <span className={s.labGroup}>
          <Link href={href(dir, 'light')} aria-current={theme === 'light' ? 'page' : undefined}>
            Claro
          </Link>
          <Link href={href(dir, 'dark')} aria-current={theme === 'dark' ? 'page' : undefined}>
            Oscuro
          </Link>
        </span>
      </nav>
      <p className={s.labIdea}>
        <b>{info.name}.</b> {info.idea} <span>Tipografía: {info.fonts}.</span>
      </p>

      {/* La propuesta */}
      <div className={s.app} data-dir={dir} data-theme={theme}>
        <header className={s.header}>
          <div className={s.wrap}>
            <Logo dir={dir} />
            <nav className={s.nav} aria-label="Secciones">
              <a aria-current="page">Partidos</a>
              <a>Tablas</a>
              <a>Equipos</a>
              <a>Goleadores</a>
            </nav>
          </div>
        </header>

        <main className={`${s.wrap} ${s.grid}`}>
          <section className={s.colMain} aria-labelledby="h-jornada">
            <h1 id="h-jornada" className={s.h1}>
              Fecha {featured.matchday}
            </h1>
            <FeaturedMatch match={featured} dir={dir} />
            <GoalMoment match={featured} event={lastGoal} dir={dir} />
            <h2 className={s.h2}>Más partidos de la fecha</h2>
            <div className={s.rows}>
              {others.map((m) => (
                <MatchRow key={m.id} match={m} />
              ))}
            </div>
          </section>
          <aside className={s.colSide} aria-labelledby="h-tabla">
            <h2 id="h-tabla" className={s.h2}>
              Todos contra todos
            </h2>
            <MiniTable rows={MOCK_STANDINGS.slice(0, 10)} />
          </aside>
        </main>

        <nav className={s.bottomNav} aria-label="Navegación móvil">
          <a aria-current="page">Partidos</a>
          <a>Tablas</a>
          <a>Equipos</a>
          <a>Más</a>
        </nav>
      </div>
    </div>
  );
}
