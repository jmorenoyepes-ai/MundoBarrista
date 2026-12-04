'use client';

import { useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent } from 'react';
import { cn } from '@/lib/utils';

// --------------------------------------------
// Botón: un estilo sólido (tinta) y uno de contorno. Presión con scale 0.97.
// --------------------------------------------
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'solid' | 'outline' | 'ghost' };

export function Button({ variant = 'solid', className, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-2 px-5 font-display text-[18px] font-extrabold uppercase tracking-[0.02em]',
        'transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40',
        variant === 'solid' && 'bg-ink text-paper [@media(hover:hover)]:hover:opacity-80',
        variant === 'outline' &&
          'border-2 border-ink text-ink [@media(hover:hover)]:hover:bg-ink [@media(hover:hover)]:hover:text-paper',
        variant === 'ghost' && 'text-ink underline-offset-4 [@media(hover:hover)]:hover:underline',
        className,
      )}
    />
  );
}

// --------------------------------------------
// Pestañas con indicador que se desliza (transform, 220ms ease-out).
// Teclado: flechas izquierda/derecha, Inicio, Fin. El cambio por teclado no anima.
// --------------------------------------------
export function Tabs({
  tabs,
  value,
  onChange,
  label,
  idBase,
}: {
  tabs: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
  label: string;
  /** Si se da, enlaza cada pestaña con su panel: `${idBase}-panel-${id}` */
  idBase?: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [instant, setInstant] = useState(false);
  const index = Math.max(0, tabs.findIndex((t) => t.id === value));

  const onKey = (e: KeyboardEvent) => {
    const last = tabs.length - 1;
    const next =
      e.key === 'ArrowRight' ? (index === last ? 0 : index + 1)
      : e.key === 'ArrowLeft' ? (index === 0 ? last : index - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : -1;
    if (next < 0) return;
    e.preventDefault();
    setInstant(true);
    onChange(tabs[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKey}
      className="relative grid border-b-2 border-ink"
      style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
    >
      {tabs.map((t, i) => (
        <button
          key={t.id}
          ref={(el) => {
            refs.current[i] = el;
          }}
          role="tab"
          type="button"
          id={idBase ? `${idBase}-tab-${t.id}` : undefined}
          aria-controls={idBase ? `${idBase}-panel-${t.id}` : undefined}
          aria-selected={i === index}
          tabIndex={i === index ? 0 : -1}
          onClick={() => {
            setInstant(false);
            onChange(t.id);
          }}
          className={cn(
            'min-h-12 px-1 font-display text-[15px] font-extrabold sm:px-2 sm:text-[17px] uppercase leading-none tracking-[0.02em] transition-colors duration-150',
            i === index ? 'text-ink' : 'text-muted [@media(hover:hover)]:hover:text-ink',
          )}
        >
          {t.label}
        </button>
      ))}
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute bottom-[-2px] left-0 h-[5px] bg-ink',
          instant ? 'transition-none' : 'transition-transform duration-[220ms] ease-out motion-reduce:transition-none',
        )}
        style={{ width: `${100 / tabs.length}%`, transform: `translateX(${index * 100}%)` }}
      />
    </div>
  );
}

// --------------------------------------------
// Chips de fecha (desplazamiento horizontal con snap)
// --------------------------------------------
export function MatchdayChips({
  items,
  value,
  onChange,
}: {
  items: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div
      className="-mx-5 flex snap-x gap-2 overflow-x-auto overscroll-x-contain px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
      role="radiogroup"
      aria-label="Fecha"
    >
      {items.map((it) => {
        const on = it.id === value;
        return (
          <button
            key={it.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(it.id)}
            className={cn(
              'min-h-11 shrink-0 snap-start whitespace-nowrap border-2 px-4 font-display text-[16px] font-extrabold uppercase transition-[transform,background-color,color,border-color] duration-150 ease-out active:scale-[0.97]',
              on
                ? 'border-ink bg-ink text-paper'
                : 'border-line-strong text-muted [@media(hover:hover)]:hover:border-ink [@media(hover:hover)]:hover:text-ink',
            )}
          >
            {it.label}
          </button>
        );
      })}
    </div>
  );
}
