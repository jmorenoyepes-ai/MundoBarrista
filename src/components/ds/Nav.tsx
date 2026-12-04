'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarDays, Ellipsis, ListOrdered, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Logo } from './Brand';
import { ThemeToggle } from './ThemeToggle';

const ITEMS = [
  { href: '/', label: 'Partidos' },
  { href: '/tablas', label: 'Tablas' },
  { href: '/equipos', label: 'Equipos' },
  { href: '/goleadores', label: 'Goleadores' },
];

/** La sección activa: "/" solo en inicio y en partidos; el resto por prefijo. */
function isActive(href: string, path: string) {
  if (href === '/') return path === '/' || path.startsWith('/partido');
  return path === href || path.startsWith(`${href}/`);
}

export function TopNav() {
  const path = usePathname() ?? '/';
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper pt-[env(safe-area-inset-top,0px)]">
      <div className="mx-auto flex min-h-[64px] max-w-[1200px] items-center justify-between gap-6 px-5 md:min-h-[68px] md:px-8">
        <Link href="/" aria-label="MundoBarrista, inicio" className="transition-transform duration-150 ease-out active:scale-[0.97]">
          <Logo />
        </Link>
        <nav aria-label="Secciones" className="hidden items-center gap-1 md:flex">
          {ITEMS.map((it) => {
            const on = isActive(it.href, path);
            return (
              <Link
                key={it.href}
                href={it.href}
                aria-current={on ? 'page' : undefined}
                className={cn(
                  'px-3.5 py-2.5 font-display text-[18px] font-extrabold uppercase tracking-[0.02em] transition-colors duration-150',
                  on ? 'text-ink shadow-[inset_0_-3px_0_var(--ink)]' : 'text-muted [@media(hover:hover)]:hover:text-ink',
                )}
              >
                {it.label}
              </Link>
            );
          })}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}

const MOBILE = [
  { href: '/', label: 'Partidos', Icon: CalendarDays },
  { href: '/tablas', label: 'Tablas', Icon: ListOrdered },
  { href: '/equipos', label: 'Equipos', Icon: Shield },
  { href: '/mas', label: 'Más', Icon: Ellipsis },
];

/** Barra inferior del celular: cuatro destinos, el activo con la marca de tinta arriba. */
export function BottomNav() {
  const path = usePathname() ?? '/';
  return (
    <nav
      aria-label="Navegación"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t-2 border-ink bg-paper pb-[env(safe-area-inset-bottom,0px)] md:hidden"
    >
      {MOBILE.map(({ href, label, Icon }) => {
        const on = href === '/mas' ? path === '/mas' || path === '/goleadores' || path === '/estado' : isActive(href, path);
        return (
          <Link
            key={href}
            href={href}
            aria-current={on ? 'page' : undefined}
            className={cn(
              'flex min-h-[58px] select-none flex-col items-center justify-center gap-1 font-display text-[13px] font-extrabold uppercase tracking-[0.03em] transition-[transform,color] duration-100 ease-out active:scale-[0.94]',
              on ? 'text-ink shadow-[inset_0_3px_0_var(--ink)]' : 'text-muted',
            )}
          >
            <Icon size={22} strokeWidth={on ? 2.5 : 2} aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
