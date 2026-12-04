import Image from 'next/image';
import type { Team } from '@/types/football';
import { crestSrc } from '@/lib/crests';
import { cn } from '@/lib/utils';

/** Escudo del club. Sin imagen: monograma con sus colores. */
export function Crest({ team, size = 32, className }: { team: Team; size?: number; className?: string }) {
  const src = crestSrc(team);
  if (!src) {
    return (
      <span
        className={cn('inline-grid shrink-0 place-items-center rounded-full font-display font-extrabold', className)}
        style={{
          width: size,
          height: size,
          fontSize: size * 0.34,
          background: team.primaryColor,
          color: team.secondaryColor,
        }}
        role="img"
        aria-label={team.name}
      >
        {team.shortName}
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt={team.name}
      width={size}
      height={size}
      className={cn('shrink-0 object-contain', className)}
      style={{ width: size, height: size }}
      unoptimized={src.endsWith('.svg')}
    />
  );
}
