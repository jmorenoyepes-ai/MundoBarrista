import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Logo } from './Brand';
import { ThemeToggle } from './ThemeToggle';

const ITEMS = [
  { href: '/', label: 'Partidos' },
  { href: '/tablas', label: 'Tablas' },
  { href: '/equipos', label: 'Equipos' },
  { href: '/goleadores', label: 'Goleadores' },
];

export function TopNav({ current = '/' }: { current?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper">
      <div className="mx-auto flex min-h-[68px] max-w-[1200px] items-center justify-between gap-6 px-5 md:px-8">
        <Link href="/" aria-label="MundoBarrista, inicio" className="transition-transform duration-150 ease-out active:scale-[0.97]">
          <Logo />
        </Link>
        <nav aria-label="Secciones" className="hidden items-center gap-1 md:flex">
          {ITEMS.map((it) => (
            <Link
              key={it.href}
              href={it.href}
              aria-current={it.href === current ? 'page' : undefined}
              className={cn(
                'px-3.5 py-2.5 font-display text-[18px] font-extrabold uppercase tracking-[0.02em] transition-colors duration-150',
                it.href === current ? 'text-ink shadow-[inset_0_-3px_0_var(--ink)]' : 'text-muted [@media(hover:hover)]:hover:text-ink',
              )}
            >
              {it.label}
            </Link>
          ))}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}

export function BottomNav({ current = '/' }: { current?: string }) {
  const items = [...ITEMS.slice(0, 3), { href: '/mas', label: 'Más' }];
  return (
    <nav
      aria-label="Navegación"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t-2 border-ink bg-paper pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {items.map((it) => (
        <Link
          key={it.href}
          href={it.href}
          aria-current={it.href === current ? 'page' : undefined}
          className={cn(
            'grid min-h-14 place-items-center font-display text-[15px] font-extrabold uppercase select-none',
            it.href === current ? 'text-ink shadow-[inset_0_3px_0_var(--ink)]' : 'text-muted',
          )}
        >
          {it.label}
        </Link>
      ))}
    </nav>
  );
}
