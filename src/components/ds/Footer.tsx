import Link from 'next/link';
import { Logo } from './Brand';
import { LeagueLogo } from './League';

const COLS = [
  {
    title: 'Fútbol',
    links: [
      { href: '/', label: 'Partidos' },
      { href: '/tablas', label: 'Tablas' },
      { href: '/equipos', label: 'Equipos' },
      { href: '/goleadores', label: 'Goleadores' },
    ],
  },
  {
    title: 'El proyecto',
    links: [
      { href: '/estado', label: 'Estado del servicio' },
      { href: '/diseno', label: 'Sistema de diseño' },
    ],
  },
];

/** Footer siempre oscuro (tema oscuro forzado) con una franja de bufanda arriba. */
export function Footer() {
  return (
    <footer data-theme="dark" className="bg-paper text-ink">
      {/* Franja de bufanda: rayas que rematan el sitio */}
      <div
        aria-hidden
        className="h-3"
        style={{ background: 'repeating-linear-gradient(90deg, var(--ink) 0 14px, var(--paper) 14px 28px)' }}
      />
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 pb-[calc(88px+env(safe-area-inset-bottom,0px))] pt-10 md:grid-cols-[1.4fr_1fr_1fr] md:px-8 md:pb-12">
        <div className="grid content-start gap-4">
          <Logo />
          <p className="max-w-[360px] text-[15px] leading-relaxed text-ink opacity-70">
            La Liga BetPlay en vivo: marcadores minuto a minuto, alineaciones, tablas y la pelea del descenso.
          </p>
          <LeagueLogo height={56} className="w-fit" />
        </div>
        {COLS.map((col) => (
          <nav key={col.title} aria-label={col.title} className="grid content-start gap-1">
            <p className="mb-2 text-[12px] font-bold uppercase tracking-[0.1em] text-ink opacity-50">{col.title}</p>
            {col.links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="w-fit py-1.5 font-display text-[20px] font-extrabold uppercase leading-none underline-offset-4 transition-colors duration-150 [@media(hover:hover)]:hover:underline"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        ))}
        <p className="border-t border-[color-mix(in_srgb,var(--ink)_18%,transparent)] pt-5 text-[12px] leading-relaxed text-ink opacity-60 md:col-span-3">
          Datos de partidos: API-Football. Los escudos y nombres de los clubes pertenecen a sus dueños. MundoBarrista no está
          afiliado a la Dimayor. © {new Date().getFullYear()} MundoBarrista.
        </p>
      </div>
    </footer>
  );
}
