import { cn } from '@/lib/utils';

/** Logo: bufanda con flecos. Blanco y negro, se invierte con el tema. */
export function Logo({ size = 'md', className }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const text = { sm: 'text-[18px]', md: 'text-[24px]', lg: 'text-[clamp(26px,8.5vw,44px)]' }[size];
  const fringe = { sm: 'w-1.5', md: 'w-2', lg: 'w-3' }[size];
  return (
    <span className={cn('inline-flex items-stretch', className)} aria-label="MundoBarrista" role="img">
      <span
        aria-hidden
        className={cn(fringe, 'bg-[repeating-linear-gradient(180deg,var(--ink)_0_2px,transparent_2px_5px)]')}
      />
      <span
        aria-hidden
        className={cn(
          text,
          'relative bg-ink px-[0.55em] pb-[0.26em] pt-[0.34em] font-display font-black uppercase leading-none tracking-[0.01em] text-paper',
          // dos hilos de costura arriba y abajo, proporcionales al tamaño
          'before:absolute before:inset-x-0 before:top-[0.12em] before:h-[max(1px,0.07em)] before:bg-paper',
          'after:absolute after:inset-x-0 after:bottom-[0.12em] after:h-[max(1px,0.07em)] after:bg-paper',
        )}
      >
        MundoBarrista
      </span>
      <span
        aria-hidden
        className={cn(fringe, 'bg-[repeating-linear-gradient(180deg,var(--ink)_0_2px,transparent_2px_5px)]')}
      />
    </span>
  );
}

/** Indicador EN VIVO con minuto. */
export function LiveBadge({ minute, size = 'md' }: { minute?: number; size?: 'sm' | 'md' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 bg-live font-display font-extrabold uppercase leading-none tracking-[0.04em] text-white',
        size === 'md' ? 'px-2.5 py-1.5 text-[15px]' : 'px-1.5 py-1 text-[12px]',
      )}
    >
      <i className="h-2 w-2 rounded-full bg-current motion-safe:animate-[mb-pulse_1.6s_ease-in-out_infinite]" aria-hidden />
      En vivo{minute != null && <b className="font-black">{minute}&apos;</b>}
    </span>
  );
}
