import type { CSSProperties, ElementType, ReactNode } from 'react';
import type { ClubSwatch } from '@/lib/club-colors';
import { cn } from '@/lib/utils';
import s from './trapo.module.css';

export function clubVars(sw: ClubSwatch): CSSProperties {
  return {
    '--club': sw.bg,
    '--club-ink': sw.ink,
    '--club-edge': sw.needsOutline ? 'var(--line-strong)' : 'transparent',
  } as CSSProperties;
}

// --------------------------------------------
// Borde colgado: una baldosa de 120×18 que se repite en horizontal.
// Arriba la tela con borde ondulado; debajo, flecos que siguen la onda.
// --------------------------------------------
const P = 120; // periodo (debe coincidir con --period del CSS)
const H = 18;
const edge = (x: number) => 6 - 4 * Math.sin((2 * Math.PI * x) / P);

function buildHangMask(): string {
  const pts: string[] = [];
  for (let x = P; x >= 0; x -= 4) pts.push(`${x} ${edge(x).toFixed(2)}`);
  const cloth = `M0 0H${P}V${edge(P).toFixed(2)}L${pts.join('L')}Z`;
  const threads: string[] = [];
  for (let x = 1.5; x < P; x += 4) {
    const y = edge(x) - 1;
    threads.push(`<rect x='${x}' y='${y.toFixed(2)}' width='1.6' height='9' rx='.8'/>`);
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${P}' height='${H}' viewBox='0 0 ${P} ${H}' preserveAspectRatio='none'><path d='${cloth}'/>${threads.join('')}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
const HANG_MASK = buildHangMask();

interface TrapoProps {
  swatch: ClubSwatch;
  children?: ReactNode;
  className?: string;
  /** Pespunte: alrededor ('box'), arriba y abajo ('x') o ninguno */
  stitch?: 'box' | 'x' | 'none';
  /** Rayas de bufanda arriba */
  band?: boolean;
  /** Flecos rectos abajo (si no cuelga) */
  fringe?: boolean;
  /** Bandera colgada: borde de abajo ondulado con flecos */
  hang?: boolean;
  /** Ondea en hover del propio elemento o de un padre con la clase `trapo-host` */
  interactive?: boolean;
  /** Ondea en bucle (momento de gol) */
  waving?: boolean;
  as?: ElementType;
  style?: CSSProperties;
  /** Estampado CSS (background) del club: rayas, cuadros */
  pattern?: string;
}

/** Bandera de tela del color del club: trama, pliegues, grano, costura y flecos. */
export function Trapo({
  swatch,
  children,
  className,
  stitch = 'x',
  band = false,
  fringe = false,
  hang = false,
  interactive = false,
  waving = false,
  as: Tag = 'div',
  style,
  pattern,
}: TrapoProps) {
  return (
    <Tag
      className={cn(s.trapo, hang && s.hang, interactive && s.interactive, waving && s.waving, pattern && s.patterned, className)}
      style={{ ...clubVars(swatch), ...(hang ? { '--hang-mask': HANG_MASK } : null),
        ...(pattern ? { '--pat-shadow': swatch.ink === '#ffffff' ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.6)' } : null), ...style } as CSSProperties}
    >
      {pattern && <span className={s.pattern} style={{ background: pattern }} aria-hidden />}
      <span className={s.folds} aria-hidden />
      <span className={s.drop} aria-hidden />
      {hang && <span className={s.hem} aria-hidden />}
      {band && <span className={s.bandStripe} aria-hidden />}
      {stitch !== 'none' && <span className={cn(s.stitch, stitch === 'x' && s.stitchX)} aria-hidden />}
      {fringe && !hang && <span className={s.fringeBottom} aria-hidden />}
      {children}
    </Tag>
  );
}
