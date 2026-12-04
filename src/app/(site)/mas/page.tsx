import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { ThemeToggle } from '@/components/ds/ThemeToggle';

export const metadata: Metadata = {
  title: 'Más · MundoBarrista',
  robots: { index: false },
};

const LINKS = [
  { href: '/goleadores', label: 'Goleadores', note: 'Tabla de goleadores de la liga' },
  { href: '/estado', label: 'Estado del servicio', note: 'Conexión con la API y la caché' },
  { href: '/diseno', label: 'Sistema de diseño', note: 'Colores, trapos y componentes' },
];

// Menú del celular para lo que no cabe en la barra inferior.
export default function MasPage() {
  return (
    <main className="mx-auto grid max-w-[720px] gap-6 px-5 pb-12 pt-8 md:px-8">
      <h1 className="font-display text-[clamp(52px,9vw,96px)] font-black uppercase leading-[0.85]">Más</h1>
      <ul className="border-2 border-ink bg-surface">
        {LINKS.map((l) => (
          <li key={l.href} className="border-b border-line last:border-b-0">
            <Link
              href={l.href}
              className="flex min-h-[64px] items-center justify-between gap-4 px-4 py-3 transition-colors duration-150 active:bg-surface-2 [@media(hover:hover)]:hover:bg-surface-2"
            >
              <span className="grid">
                <span className="font-display text-[22px] font-extrabold uppercase leading-none">{l.label}</span>
                <span className="mt-1 text-[14px] text-muted">{l.note}</span>
              </span>
              <ChevronRight size={20} aria-hidden className="shrink-0 text-muted" />
            </Link>
          </li>
        ))}
        <li className="flex min-h-[64px] items-center justify-between gap-4 px-4 py-3">
          <span className="grid">
            <span className="font-display text-[22px] font-extrabold uppercase leading-none">Tema</span>
            <span className="mt-1 text-[14px] text-muted">Claro u oscuro. Sin elegir, sigue a tu celular.</span>
          </span>
          <ThemeToggle />
        </li>
      </ul>
    </main>
  );
}
