import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import {
  MOCK_MATCHES_JORNADA_10,
  MOCK_MATCH_DETAIL_NACIONAL_MILLOS,
  MOCK_STANDINGS,
  MOCK_TEAMS,
} from '@/mocks/betplay-data';
import { teamSwatch } from '@/lib/club-colors';
import { popularName } from '@/lib/team-names';
import { trapoPattern } from '@/lib/kits';
import { Logo, LiveBadge } from '@/components/ds/Brand';
import { Crest } from '@/components/ds/Crest';
import { MatchRow, Scoreboard } from '@/components/ds/Match';
import { BottomNav, TopNav } from '@/components/ds/Nav';
import { FormGuide, StandingsTable } from '@/components/ds/Table';
import { Trapo } from '@/components/ds/Trapo';
import { ControlsDemo, GoalDemo } from './Playground';

// Fase 1 · catálogo del sistema de diseño. Página interna, no indexable.
export const metadata: Metadata = {
  title: 'Sistema de diseño · MundoBarrista',
  robots: { index: false, follow: false },
};

function Block({ id, title, note, children }: { id: string; title: string; note?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 border-t-2 border-ink pt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id={id} className="font-display text-[32px] font-black uppercase leading-none">
          {title}
        </h2>
        {note && <p className="max-w-[560px] text-[14px] text-muted">{note}</p>}
      </div>
      {children}
    </section>
  );
}

const TOKENS = [
  ['paper', 'Fondo'],
  ['surface', 'Tarjetas'],
  ['surface-2', 'Hundido'],
  ['ink', 'Tinta'],
  ['muted', 'Secundario'],
  ['line', 'Líneas'],
  ['live', 'En vivo'],
  ['win', 'Ganó'],
  ['draw', 'Empató'],
  ['loss', 'Perdió'],
] as const;

export default function DisenoPage() {
  const matches = MOCK_MATCHES_JORNADA_10;
  const live = matches.find((m) => m.status === 'LIVE')!;
  const scheduled = matches.find((m) => m.status === 'SCHEDULED')!;
  const rows = [
    matches.find((m) => m.status === 'LIVE' && m.id !== live.id)!,
    ...matches.filter((m) => m.status === 'FINISHED').slice(0, 2),
    scheduled,
  ];

  return (
    <div className="min-h-screen bg-paper pb-24 text-ink md:pb-16">
      <TopNav />
      <main className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-14 px-5 pt-8 md:px-8">
        <header className="grid gap-3">
          <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-muted">Fase 1 · Sistema de diseño</p>
          <h1 className="font-display text-[clamp(56px,10vw,112px)] font-black uppercase leading-[0.85]">Trapo</h1>
          <p className="max-w-[620px] text-[17px] text-muted">
            La marca va en blanco y negro; el color lo ponen los clubes, en trapos de tela. Cambia el tema con el botón de arriba
            a la derecha.
          </p>
        </header>

        <Block id="marca" title="Marca" note="Bufanda con flecos. Se invierte sola en modo oscuro.">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[2fr_1fr]">
            <div className="grid min-h-[180px] place-items-center border-2 border-ink bg-surface p-6">
              <Logo size="lg" />
            </div>
            <div className="grid gap-4">
              <div className="grid place-items-center border border-line bg-surface p-6">
                <Logo />
              </div>
              <div className="grid place-items-center border border-line bg-surface p-6">
                <Logo size="sm" />
              </div>
            </div>
          </div>
        </Block>

        <Block id="trapos" title="Los 20 trapos" note="Tela con trama, pliegues, costura y flecos. Pasa el mouse: la tela se mueve un poco.">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {MOCK_TEAMS.map((t) => (
              <Trapo
                key={t.id}
                swatch={teamSwatch(t)}
                pattern={trapoPattern(t)}
                band
                hang
                interactive
                className="flex min-h-[148px] flex-col justify-end gap-2 px-3.5 pt-7"
              >
                <Crest team={t} size={36} className="drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]" />
                <span className="font-display text-[24px] font-black uppercase leading-[0.9]">{popularName(t)}</span>
              </Trapo>
            ))}
          </div>
        </Block>

        <Block id="color" title="Color" note="Neutros de tela cruda (claro) y asfalto (oscuro). Solo cuatro colores con significado.">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {TOKENS.map(([token, label]) => (
              <div key={token} className="border border-line bg-surface">
                <div className="h-16 border-b border-line" style={{ background: `var(--${token})` }} />
                <div className="px-3 py-2">
                  <p className="text-[14px] font-semibold">{label}</p>
                  <p className="text-[12px] text-muted">--{token}</p>
                </div>
              </div>
            ))}
          </div>
        </Block>

        <Block id="tipo" title="Tipografía" note="Big Shoulders Display para gritar; Barlow para leer. Números tabulares en todo.">
          <div className="grid gap-4 border border-line bg-surface p-5">
            <p className="font-display text-[clamp(56px,9vw,96px)] font-black uppercase leading-[0.85]">Fecha 10</p>
            <p className="font-display text-[32px] font-black uppercase leading-none">Todos contra todos</p>
            <p className="font-display text-[20px] font-extrabold uppercase">Nacional 2–1 Millonarios</p>
            <p className="max-w-[620px] text-[17px] leading-relaxed">
              Nacional se impone en el Atanasio Girardot con goles de Morelos e Hinestroza. Leonardo Castro había empatado para
              Millonarios antes del descanso.
            </p>
            <p className="text-[13px] font-semibold uppercase tracking-[0.06em] text-muted">Estadio Atanasio Girardot · 1.495 msnm</p>
          </div>
        </Block>

        <Block id="controles" title="Controles" note="Un botón sólido y uno de contorno. Todo responde al presionar.">
          <ControlsDemo />
          <div className="flex flex-wrap items-center gap-4">
            <LiveBadge minute={67} />
            <LiveBadge minute={34} size="sm" />
            <FormGuide form={['W', 'W', 'D', 'L', 'W']} />
          </div>
        </Block>

        <Block id="partidos" title="Partidos" note="El partido destacado usa los trapos; la lista es limpia, con una lengüeta del color de cada club.">
          <div className="grid gap-4 lg:grid-cols-2">
            <Scoreboard match={live} />
            <Scoreboard match={scheduled} />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {rows.map((m) => (
              <MatchRow key={m.id} match={m} />
            ))}
          </div>
        </Block>

        <Block id="tabla" title="Tabla" note="Franja verde para cuadrangulares; la línea gruesa marca el corte.">
          <StandingsTable rows={MOCK_STANDINGS} caption="Tabla de posiciones, todos contra todos" />
        </Block>

        <Block id="gol" title="Momento de gol" note="Entra la bandera del club, sale la camiseta del goleador, gira y muestra su dorsal. No tapa la pantalla.">
          <div>
            <GoalDemo
              match={live}
              events={MOCK_MATCH_DETAIL_NACIONAL_MILLOS.events}
              players={[
                ...(MOCK_MATCH_DETAIL_NACIONAL_MILLOS.lineups?.home.startingXI ?? []),
                ...(MOCK_MATCH_DETAIL_NACIONAL_MILLOS.lineups?.away.startingXI ?? []),
                ...(MOCK_MATCH_DETAIL_NACIONAL_MILLOS.lineups?.home.substitutes ?? []),
                ...(MOCK_MATCH_DETAIL_NACIONAL_MILLOS.lineups?.away.substitutes ?? []),
              ]}
            />
          </div>
        </Block>
      </main>
      <BottomNav />
    </div>
  );
}
