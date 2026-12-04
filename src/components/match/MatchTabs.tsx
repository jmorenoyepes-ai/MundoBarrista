'use client';

import { useEffect, useState } from 'react';
import { Tabs } from '@/components/ds/Controls';

const TABS = [
  { id: 'resumen', label: 'Resumen' },
  { id: 'alineaciones', label: 'Alineaciones' },
  { id: 'estadisticas', label: 'Estadísticas' },
  { id: 'historial', label: 'Historial' },
] as const;
type TabId = (typeof TABS)[number]['id'];

/**
 * Pestañas de la ficha. Los paneles llegan ya renderizados desde el servidor;
 * aquí solo se elige cuál se ve. La pestaña queda en el enlace (#alineaciones).
 * Cambiar de pestaña no anima el contenido: es una acción frecuente.
 */
export function MatchTabs({ panels }: { panels: Record<TabId, React.ReactNode> }) {
  const [tab, setTab] = useState<TabId>('resumen');

  useEffect(() => {
    const h = window.location.hash.slice(1);
    if (TABS.some((t) => t.id === h)) setTab(h as TabId);
  }, []);

  const change = (id: string) => {
    setTab(id as TabId);
    history.replaceState(null, '', id === 'resumen' ? window.location.pathname : `#${id}`);
  };

  return (
    <div className="grid gap-5">
      <Tabs tabs={[...TABS]} value={tab} onChange={change} label="Secciones del partido" idBase="ficha" />
      {TABS.map((t) => (
        <div key={t.id} role="tabpanel" id={`ficha-panel-${t.id}`} aria-labelledby={`ficha-tab-${t.id}`} hidden={tab !== t.id}>
          {panels[t.id]}
        </div>
      ))}
    </div>
  );
}
