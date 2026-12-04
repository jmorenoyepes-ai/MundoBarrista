import type { Metadata } from 'next';
import { footballService } from '@/lib/football-service';
import { pendingMatches } from '@/lib/simulator';
import { StandingsTable } from '@/components/ds/Table';
import { ReclassificationTable, RelegationTable } from '@/components/tables/OtherTables';
import { Simulator } from '@/components/tables/Simulator';
import { TablesTabs } from '@/components/tables/TablesTabs';
import { VISTAS, type Vista } from '@/components/tables/vistas';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Tablas de la Liga BetPlay 2026 · Posiciones, reclasificación y descenso · MundoBarrista',
  description:
    'Tabla de posiciones, reclasificación y promedio del descenso de la Liga BetPlay, con un simulador para ver cómo quedaría la tabla con los partidos que faltan.',
};

export default async function TablasPage({ searchParams }: { searchParams: { vista?: string } }) {
  const [standings, reclassification, relegation, matches] = await Promise.all([
    footballService.getStandings(),
    footballService.getReclassification(),
    footballService.getRelegation(),
    footballService.getMatches(),
  ]);
  const initial = (VISTAS.some((v) => v.id === searchParams.vista) ? searchParams.vista : 'posiciones') as Vista;

  return (
    <main className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-6 px-5 pb-12 pt-8 md:px-8">
      <header className="grid gap-1">
        <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-muted">Liga BetPlay 2026-II</p>
        <h1 className="font-display text-[clamp(52px,9vw,96px)] font-black uppercase leading-[0.85]">Tablas</h1>
      </header>
      <TablesTabs
        initial={initial}
        panels={{
          posiciones: <StandingsTable rows={standings} full caption="Tabla de posiciones, todos contra todos" />,
          reclasificacion: <ReclassificationTable rows={reclassification} />,
          descenso: <RelegationTable rows={relegation} />,
          simulador: <Simulator pending={pendingMatches(matches)} standings={standings} relegation={relegation} />,
        }}
      />
    </main>
  );
}
