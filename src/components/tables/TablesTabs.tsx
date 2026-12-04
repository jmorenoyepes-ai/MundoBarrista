'use client';

import { useState } from 'react';
import { Tabs } from '@/components/ds/Controls';
import { VISTAS, type Vista } from './vistas';


/** Pestañas de Tablas. La vista queda en el enlace (?vista=descenso) para poder compartirla. */
export function TablesTabs({ initial, panels }: { initial: Vista; panels: Record<Vista, React.ReactNode> }) {
  const [vista, setVista] = useState<Vista>(initial);
  const change = (id: string) => {
    setVista(id as Vista);
    const url = new URL(window.location.href);
    if (id === 'posiciones') url.searchParams.delete('vista');
    else url.searchParams.set('vista', id);
    history.replaceState(null, '', url);
  };
  return (
    <div className="grid gap-6">
      <Tabs tabs={[...VISTAS]} value={vista} onChange={change} label="Tablas" idBase="tablas" />
      {VISTAS.map((v) => (
        <div key={v.id} role="tabpanel" id={`tablas-panel-${v.id}`} aria-labelledby={`tablas-tab-${v.id}`} hidden={vista !== v.id}>
          {panels[v.id]}
        </div>
      ))}
    </div>
  );
}
