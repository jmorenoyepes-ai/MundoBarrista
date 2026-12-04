import Image from 'next/image';
import type { InternationalCup } from '@/types/football';
import { cn } from '@/lib/utils';

// Logos de la liga y las copas (de API-Football). Los emblemas recortados, sin texto,
// se leen bien a tamaño pequeño y en los dos temas; el logo completo va sobre placa clara.

export const CUPS: Record<Exclude<InternationalCup, 'NONE'>, { name: string; emblem: string }> = {
  LIBERTADORES: { name: 'Copa Libertadores', emblem: '/leagues/libertadores-emblema.png' },
  SUDAMERICANA: { name: 'Copa Sudamericana', emblem: '/leagues/sudamericana-emblema.png' },
};

/** Emblema de una copa internacional. */
export function CupEmblem({ cup, size = 22, className }: { cup: InternationalCup; size?: number; className?: string }) {
  if (cup === 'NONE') return null;
  const c = CUPS[cup];
  return <Image src={c.emblem} alt={c.name} width={size} height={size} className={cn('shrink-0 object-contain', className)} />;
}

/** Etiqueta "Liga BetPlay 2026-II" con el emblema de la liga, para encabezados. */
export function LeagueTag({ children = 'Liga BetPlay 2026-II', className }: { children?: React.ReactNode; className?: string }) {
  return (
    <p className={cn('inline-flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.1em] text-muted', className)}>
      <Image src="/leagues/liga-betplay-emblema.png" alt="" width={22} height={22} className="shrink-0" />
      {children}
    </p>
  );
}

/** Logo completo de la Liga BetPlay Dimayor sobre una placa clara (se lee igual en tema oscuro). */
export function LeagueLogo({ height = 64, className }: { height?: number; className?: string }) {
  return (
    <span className={cn('inline-grid place-items-center bg-[#f8f6f1] p-2.5', className)}>
      <Image
        src="/leagues/liga-betplay.png"
        alt="Liga BetPlay Dimayor"
        width={Math.round((height * 109) / 150)}
        height={height}
      />
    </span>
  );
}
