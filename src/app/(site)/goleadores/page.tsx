import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Goleadores de la Liga BetPlay · MundoBarrista',
  description: 'Tabla de goleadores de la Liga BetPlay Dimayor.',
};

export default function GoleadoresPage() {
  return (
    <main className="mx-auto grid max-w-[1200px] gap-6 px-5 pb-16 pt-8 md:px-8">
      <h1 className="font-display text-[clamp(52px,9vw,96px)] font-black uppercase leading-[0.85]">Goleadores</h1>
      <div className="grid max-w-[620px] gap-4 border-2 border-ink bg-surface p-6">
        <p className="font-display text-[26px] font-black uppercase leading-none">Llega con los datos reales</p>
        <p className="text-[16px] leading-relaxed text-muted">
          La tabla de goleadores se arma con las estadísticas de API-Football. La activamos cuando conectemos la API; mientras
          tanto puedes ver los goles de cada partido en su ficha.
        </p>
        <Link
          href="/"
          className="inline-flex min-h-11 w-fit items-center bg-ink px-5 font-display text-[18px] font-extrabold uppercase text-paper transition-transform duration-150 ease-out active:scale-[0.97]"
        >
          Ver partidos
        </Link>
      </div>
    </main>
  );
}
