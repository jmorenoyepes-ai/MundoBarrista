'use client';

import { useEffect, useState } from 'react';
import type { Team } from '@/types/football';
import { teamSwatch } from '@/lib/club-colors';
import { popularName } from '@/lib/team-names';
import { trapoPattern } from '@/lib/kits';
import { cn } from '@/lib/utils';
import { Crest } from './Crest';
import { Jersey } from './Jersey';
import { Trapo } from './Trapo';

export interface Goal {
  key: string | number;
  team: Team;
  home: Team;
  away: Team;
  homeScore: number;
  awayScore: number;
  minute: number;
  scorer: string;
  /** Dorsal del goleador (para la espalda de la camiseta) */
  number?: number;
}

const ENTER_MS = 450;
const HOLD_MS = 3800;
const EXIT_MS = 300;

/**
 * Momento de gol.
 *  0 ms     la bandera sube desde abajo (ease-drawer, 450ms); el texto viaja con ella
 *  250 ms   la camiseta sale de detrás de la bandera (500ms, ease-out)
 *  900 ms   la camiseta gira y muestra apellido y dorsal (1000ms, ease-in-out)
 *  ~4,2 s   todo baja junto (ease-out, 300ms)
 * No tapa el contenido: vive abajo, sobre la navegación del celular.
 * Con movimiento reducido: solo fundidos y la espalda de la camiseta ya visible.
 */
export function GoalMoment({ goal, onDone }: { goal: Goal | null; onDone: () => void }) {
  const [state, setState] = useState<'idle' | 'in' | 'out'>('idle');

  useEffect(() => {
    if (!goal) return;
    setState('idle');
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setState('in')));
    const t1 = setTimeout(() => setState('out'), ENTER_MS + HOLD_MS);
    const t2 = setTimeout(onDone, ENTER_MS + HOLD_MS + EXIT_MS);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [goal, onDone]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(56px+env(safe-area-inset-bottom)+12px)] z-50 flex justify-center px-4 md:bottom-6"
    >
      {goal && (
        <div
          key={goal.key}
          className={cn(
            'relative w-full max-w-[560px] transition-[transform,opacity]',
            state === 'in'
              ? 'translate-y-0 opacity-100 duration-[450ms] ease-drawer'
              : 'translate-y-[calc(100%+180px)] opacity-0 duration-300 ease-out',
            'motion-reduce:translate-y-0',
          )}
        >
          {/* Camiseta: sale de detrás de la bandera (queda debajo en el apilado) */}
          <div className="absolute bottom-[calc(100%-12px)] right-3 z-0 w-[132px] sm:right-6 sm:w-[156px]">
            <Jersey team={goal.team} number={goal.number} name={goal.scorer} />
          </div>

          <div className="relative z-10 drop-shadow-[0_10px_16px_rgba(0,0,0,0.35)]">
          <Trapo
            swatch={teamSwatch(goal.team)}
            pattern={trapoPattern(goal.team)}
            waving={state === 'in'}
            hang
            band
            stitch="x"
            className="pointer-events-auto flex flex-wrap items-center gap-x-4 gap-y-2 px-5 pt-6"
          >
            <Crest team={goal.team} size={48} className="drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]" />
            <span className="font-display text-[clamp(40px,10vw,64px)] font-black uppercase leading-[0.85]">¡Gooool!</span>
            <span className="flex min-w-0 basis-full flex-col items-start text-left sm:ml-auto sm:basis-auto sm:items-end sm:text-right">
              <b className="whitespace-nowrap font-display text-[20px] font-extrabold uppercase leading-none">
                {popularName(goal.home)} {goal.homeScore}–{goal.awayScore} {popularName(goal.away)}
              </b>
              <span className="mt-1 truncate text-[14px] font-medium opacity-90">
                {goal.minute}&apos; · {goal.scorer}
                {goal.number != null && ` · #${goal.number}`}
              </span>
            </span>
          </Trapo>
          </div>
        </div>
      )}
    </div>
  );
}
