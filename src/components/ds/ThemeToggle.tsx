'use client';

import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

/** Aplica el tema y pinta la barra de estado del celular con el color del fondo. */
function applyTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  const color = t === 'dark' ? '#121110' : '#efebe3';
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', color));
}

/** Interruptor claro/oscuro. Sin elección guardada, sigue al sistema (también si cambia). */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const current = (document.documentElement.dataset.theme as Theme) ?? 'light';
    applyTheme(current); // el script inicial puede correr antes de que existan los meta theme-color
    setTheme(current);
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (localStorage.getItem('mb-theme')) return;
      const t: Theme = mq.matches ? 'dark' : 'light';
      applyTheme(t);
      setTheme(t);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem('mb-theme', next);
    setTheme(next);
  };

  const dark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      className="grid h-11 w-11 place-items-center border-2 border-ink text-ink transition-transform duration-150 ease-out active:scale-[0.96] [@media(hover:hover)]:hover:bg-ink [@media(hover:hover)]:hover:text-paper"
    >
      {/* Antes de hidratar mostramos un ícono neutro del mismo tamaño para no mover nada */}
      {theme === null ? <span className="h-5 w-5" /> : dark ? <Sun size={20} strokeWidth={2.25} /> : <Moon size={20} strokeWidth={2.25} />}
    </button>
  );
}
