import { footballService } from '@/lib/football-service';
import { currentMatchday } from '@/lib/matchday';
import { MatchdayBoard } from '@/components/home/MatchdayBoard';
import { MiniRelegation, MiniStandings } from '@/components/home/SidePanels';

export const dynamic = 'force-dynamic';

// Inicio: la fecha en juego con su partido destacado, y al lado los 8 y el descenso.
export default async function HomePage() {
  const [matches, standings, relegation] = await Promise.all([
    footballService.getMatches(),
    footballService.getStandings(),
    footballService.getRelegation(),
  ]);

  return (
    <main className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-10 px-5 pb-12 pt-8 md:px-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
      <MatchdayBoard matches={matches} standings={standings} initial={currentMatchday(matches)} />
      <aside className="grid content-start gap-5">
        <MiniStandings rows={standings} />
        <MiniRelegation rows={relegation} />
      </aside>
    </main>
  );
}
