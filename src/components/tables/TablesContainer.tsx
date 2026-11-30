'use client';

// ============================================
// MundoBarrista — Contenedor Maestro del Centro de Tablas
// Pestañas animadas con Framer Motion:
// 1. Todos contra Todos (con Radar de Cuadrangulares)
// 2. Calculadora del Descenso (Simulador 3D en tiempo real)
// 3. Pasaporte Continental (Reclasificación y Copas)
// ============================================

import { useState } from 'react';
import { StandingItem, RelegationItem, ReclassificationItem } from '@/types';
import { StandingsTable } from '@/components/tables/StandingsTable';
import { RelegationSimulator } from '@/components/tables/RelegationSimulator';
import { ReclassificationTable } from '@/components/tables/ReclassificationTable';
import { SoccerBallCanvas } from '@/components/3d/SoccerBallCanvas';
import { Trophy, ShieldAlert, Globe, Flame, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface TablesContainerProps {
  standings: StandingItem[];
  relegation: RelegationItem[];
  reclassification: ReclassificationItem[];
}

type TabType = 'POSICIONES' | 'DESCENSO' | 'RECLASIFICACION';

export function TablesContainer({
  standings,
  relegation,
  reclassification,
}: TablesContainerProps) {
  const [activeTab, setActiveTab] = useState<TabType>('POSICIONES');

  const tabs = [
    {
      id: 'POSICIONES',
      label: 'Todos contra Todos',
      badge: 'Fase Regular (1-8)',
      icon: Trophy,
      color: 'text-accent-pitch',
    },
    {
      id: 'DESCENSO',
      label: 'Calculadora del Descenso',
      badge: '¡El Fantasma de la B!',
      icon: ShieldAlert,
      color: 'text-accent-danger',
    },
    {
      id: 'RECLASIFICACION',
      label: 'Pasaporte Continental',
      badge: 'Libertadores & Sudamericana',
      icon: Globe,
      color: 'text-accent-gold',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero 3D Inmersivo del Centro de Tablas */}
      <div className="relative overflow-hidden rounded-3xl border border-card-border bg-gradient-to-r from-card via-[#122238] to-card p-6 sm:p-8 shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 relative z-10">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="flex items-center gap-1.5 rounded-full bg-accent-gold/20 px-3 py-1 text-xs font-black uppercase tracking-wider text-accent-gold border border-accent-gold/30">
                <Flame className="h-3.5 w-3.5 text-accent-gold" />
                Estadísticas Oficiales Dimayor
              </span>
              <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-black uppercase tracking-wider text-accent-pitch border border-emerald-500/30">
                <Sparkles className="h-3.5 w-3.5" />
                Simuladores Interactivos
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
              Centro de Tablas FPC
            </h1>
            <p className="text-sm sm:text-base text-gray-300 max-w-2xl leading-relaxed">
              Explora las 3 dimensiones del fútbol colombiano: la carrera a los 8 cuadrangulares, el pasaporte a las copas internacionales y el dramático promedio del descenso en vivo.
            </p>
          </div>

          {/* Balón 3D Interactivo */}
          <div className="lg:col-span-4 flex items-center justify-center">
            <div className="relative w-full max-w-[280px]">
              <SoccerBallCanvas />
              <div className="text-center -mt-2">
                <span className="text-[10px] uppercase font-extrabold tracking-widest text-emerald-400/80 bg-slate-900/80 px-2.5 py-1 rounded-full border border-emerald-500/20 shadow">
                  Interactúa con el balón 3D ⚽
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Glow de fondo */}
        <div className="absolute -left-10 -bottom-10 h-72 w-72 rounded-full bg-emerald-600/10 blur-3xl pointer-events-none" />
      </div>

      {/* Selector de Pestañas con Framer Motion */}
      <div className="flex items-center gap-2 overflow-x-auto rounded-2xl border border-card-border bg-card/90 p-2 shadow-xl scrollbar-none">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={cn(
                'relative flex items-center gap-2.5 rounded-xl px-5 py-3 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap flex-1 justify-center',
                isActive
                  ? 'bg-gradient-to-r from-accent-pitch to-emerald-600 text-slate-950 shadow-lg shadow-emerald-950/60 scale-[1.02]'
                  : 'text-gray-300 hover:text-white hover:bg-card-border/40'
              )}
            >
              <Icon
                className={cn(
                  'h-4 w-4 flex-shrink-0',
                  isActive ? 'text-slate-950' : tab.color
                )}
              />
              <div className="flex flex-col text-left">
                <span className="leading-tight">{tab.label}</span>
                <span
                  className={cn(
                    'text-[9px] font-bold tracking-wider uppercase',
                    isActive ? 'text-emerald-950' : 'text-gray-400'
                  )}
                >
                  {tab.badge}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Contenido de la Pestaña Activa con Transición */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.25 }}
        >
          {activeTab === 'POSICIONES' && <StandingsTable standings={standings} />}
          {activeTab === 'DESCENSO' && <RelegationSimulator initialData={relegation} />}
          {activeTab === 'RECLASIFICACION' && (
            <ReclassificationTable reclassification={reclassification} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
