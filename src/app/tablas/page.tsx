// ============================================
// MundoBarrista — Centro de Tablas (/tablas)
// Server Component con datos tipados y experiencia interactiva
// ============================================

import { footballService } from '@/lib/football-service';
import { TablesContainer } from '@/components/tables/TablesContainer';

export const dynamic = 'force-dynamic';

export default async function TablasPage() {
  // Cargar las 3 tablas en paralelo desde el servicio híbrido con caché
  const [standings, relegation, reclassification] = await Promise.all([
    footballService.getStandings(),
    footballService.getRelegation(),
    footballService.getReclassification(),
  ]);

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <TablesContainer
        standings={standings}
        relegation={relegation}
        reclassification={reclassification}
      />
    </main>
  );
}
