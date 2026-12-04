import type { Metadata } from 'next';
import Link from 'next/link';
import { MOCK_TEAMS } from '@/mocks/betplay-data';
import { teamSwatch } from '@/lib/club-colors';
import { trapoPattern } from '@/lib/kits';
import { popularName } from '@/lib/team-names';
import { Crest } from '@/components/ds/Crest';
import { Trapo } from '@/components/ds/Trapo';

export const metadata: Metadata = {
  title: 'Equipos de la Liga BetPlay 2026 · MundoBarrista',
  description: 'Los 20 clubes de la Liga BetPlay Dimayor 2026: ciudad, estadio y altitud de cada uno.',
};

const fmt = new Intl.NumberFormat('es-CO');

export default function EquiposPage() {
  const teams = [...MOCK_TEAMS].sort((a, b) => popularName(a).localeCompare(popularName(b), 'es'));
  return (
    <main className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-8 px-5 pb-12 pt-8 md:px-8">
      <header className="grid gap-2">
        <h1 className="font-display text-[clamp(52px,9vw,96px)] font-black uppercase leading-[0.85]">Equipos</h1>
        <p className="text-[17px] text-muted">Los 20 clubes de la Liga BetPlay 2026.</p>
      </header>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {teams.map((t) => (
          <li key={t.id}>
            <Link
              href={`/equipos/${t.slug}`}
              className="trapo-host grid h-full grid-rows-[auto_1fr] border border-line bg-surface transition-[transform,border-color] duration-150 ease-out active:scale-[0.98] [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-ink"
            >
            <Trapo
              swatch={teamSwatch(t)}
              pattern={trapoPattern(t)}
              band
              hang
              interactive
              as="div"
              className="flex min-h-[132px] flex-col justify-end gap-2 px-4 pt-7"
            >
              <Crest team={t} size={40} className="drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]" />
              <h2 className="font-display text-[28px] font-black uppercase leading-[0.9]">{popularName(t)}</h2>
            </Trapo>
            <dl className="grid gap-1 px-4 pb-4 pt-2 text-[14px]">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Ciudad</dt>
                <dd className="font-semibold">{t.city}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Estadio</dt>
                <dd className="text-right font-semibold">{t.stadium}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Altitud</dt>
                <dd className="font-semibold">{fmt.format(t.altitude)} msnm</dd>
              </div>
            </dl>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
