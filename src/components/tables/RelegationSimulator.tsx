'use client';

// ============================================
// MundoBarrista — Calculadora Interactiva del Descenso
// Simulador en tiempo real con recálculo de promedios,
// alerta del "Fantasma de la B" y confeti de salvación
// ============================================

import { useState } from 'react';
import { RelegationItem } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ShieldAlert, Sparkles, RefreshCw, AlertTriangle, Ghost } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RelegationSimulatorProps {
  initialData: RelegationItem[];
}

export function RelegationSimulator({ initialData }: RelegationSimulatorProps) {
  // Por defecto seleccionamos el equipo con mayor debate del descenso (Deportivo Cali o Boyacá Chicó)
  const defaultTeam = initialData.find((t) => t.team.slug === 'deportivo-cali') || initialData[initialData.length - 2];
  const [selectedTeamId, setSelectedTeamId] = useState<number>(defaultTeam.team.id);

  // 5 partidos simulados: 'W' (+3), 'D' (+1), 'L' (+0), o null (sin jugar)
  const [simulatedMatches, setSimulatedMatches] = useState<Array<'W' | 'D' | 'L' | null>>([
    null,
    null,
    null,
    null,
    null,
  ]);

  const selectedTeamData = initialData.find((t) => t.team.id === selectedTeamId) || initialData[0];

  // Calcular puntos y partidos simulados
  const simulatedPlayed = simulatedMatches.filter((m) => m !== null).length;
  const simulatedPoints = simulatedMatches.reduce((acc, curr) => {
    if (curr === 'W') return acc + 3;
    if (curr === 'D') return acc + 1;
    return acc;
  }, 0);

  const newTotalPoints = selectedTeamData.totalPoints + simulatedPoints;
  const newTotalPlayed = selectedTeamData.totalPlayed + simulatedPlayed;
  const newAverage = newTotalPlayed > 0 ? newTotalPoints / newTotalPlayed : 0;
  const originalAverage = selectedTeamData.average;
  const diffAverage = newAverage - originalAverage;

  // Umbral de corte de la zona de descenso (el promedio del puesto 19 actual)
  const cutoffTeam = initialData[initialData.length - 2]; // Puesto 19
  const isDirectlyRelegated = newAverage <= cutoffTeam.average && selectedTeamData.team.id === cutoffTeam.team.id;
  const isSafe = newAverage > 1.35;
  const isInDanger = newAverage < 1.25;

  const handleSimulateMatch = (index: number, result: 'W' | 'D' | 'L') => {
    const updated = [...simulatedMatches];
    updated[index] = updated[index] === result ? null : result;
    setSimulatedMatches(updated);

    // Si simula victoria y logra promedio salvador, celebrar con confeti
    if (result === 'W' && newAverage >= 1.30) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#10B981', '#FACC15', '#003DA5'],
      });
    }
  };

  const resetSimulation = () => {
    setSimulatedMatches([null, null, null, null, null]);
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-card-border bg-gradient-to-br from-card via-[#111c2e] to-card p-6 sm:p-8 shadow-2xl space-y-6">
      {/* Encabezado del Simulador */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-card-border/80 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="flex items-center gap-1 rounded-full bg-red-500/15 px-2.5 py-0.5 text-[11px] font-black uppercase text-accent-danger border border-red-500/30">
              <ShieldAlert className="h-3.5 w-3.5" />
              Simulador Exclusivo MundoBarrista
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <span>🧮 La Calculadora del Descenso</span>
          </h3>
          <p className="text-xs text-gray-300 mt-0.5">
            Elige un club y simula el desenlace de sus próximas 5 fechas para predecir si eludió la B o si desciende.
          </p>
        </div>

        {/* Reset Button */}
        {simulatedPlayed > 0 && (
          <button
            onClick={resetSimulation}
            className="flex items-center gap-1.5 rounded-xl bg-slate-800/80 px-3 py-1.5 text-xs font-bold text-gray-300 hover:text-white hover:bg-slate-700 transition-all border border-slate-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Reiniciar Fechas</span>
          </button>
        )}
      </div>

      {/* Selector de Club */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
          Selecciona el Club a Simular:
        </label>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {initialData.slice(initialData.length - 8).map((item) => {
            const isSelected = item.team.id === selectedTeamId;
            return (
              <button
                key={item.team.id}
                onClick={() => {
                  setSelectedTeamId(item.team.id);
                  resetSimulation();
                }}
                className={cn(
                  'flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex-shrink-0',
                  isSelected
                    ? 'bg-accent-gold text-slate-950 shadow-lg shadow-amber-950/40 font-black scale-105'
                    : 'bg-card border border-card-border text-gray-300 hover:text-white hover:border-slate-500'
                )}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.team.primaryColor }}
                />
                <span>{item.team.name}</span>
                <span className="text-[10px] opacity-75">({item.average.toFixed(3)})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tarjeta 3D de Estado y Promedio Recalculado */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Panel Izquierdo: Promedio Original */}
        <div className="rounded-2xl bg-main/60 border border-card-border/80 p-4 text-center flex flex-col justify-center">
          <span className="text-[11px] font-bold uppercase text-gray-400">Promedio Inicial</span>
          <span className="text-3xl font-black text-gray-300 mt-1">
            {originalAverage.toFixed(3)}
          </span>
          <span className="text-[10px] text-gray-400 mt-1">
            {selectedTeamData.totalPoints} pts en {selectedTeamData.totalPlayed} partidos
          </span>
        </div>

        {/* Panel Central: Promedio Simulado con Animación */}
        <motion.div
          layout
          className={cn(
            'rounded-2xl border-2 p-5 text-center flex flex-col justify-center relative overflow-hidden shadow-xl transition-all',
            isInDanger
              ? 'border-red-500/60 bg-gradient-to-b from-red-950/40 to-card ring-2 ring-red-500/20'
              : 'border-emerald-500/60 bg-gradient-to-b from-emerald-950/40 to-card ring-2 ring-emerald-500/20'
          )}
        >
          <span className="text-[11px] font-black uppercase tracking-wider text-gray-300">
            Promedio Proyectado
          </span>
          <motion.span
            key={newAverage}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={cn(
              'text-4xl sm:text-5xl font-black tracking-tight mt-1',
              isInDanger ? 'text-accent-danger' : 'text-accent-pitch'
            )}
          >
            {newAverage.toFixed(3)}
          </motion.span>

          <div className="flex items-center justify-center gap-1.5 mt-2 text-xs font-bold">
            {diffAverage >= 0 ? (
              <span className="text-emerald-400">+{diffAverage.toFixed(3)}</span>
            ) : (
              <span className="text-red-400">{diffAverage.toFixed(3)}</span>
            )}
            <span className="text-gray-400">
              ({newTotalPoints} pts / {newTotalPlayed} PJ)
            </span>
          </div>
        </motion.div>

        {/* Panel Derecho: Diagnóstico y Estado del Fantasma */}
        <div className="rounded-2xl bg-main/60 border border-card-border/80 p-4 flex flex-col justify-center items-center text-center">
          <AnimatePresence mode="wait">
            {isInDanger ? (
              <motion.div
                key="danger"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-1.5"
              >
                <div className="flex items-center justify-center gap-1.5 text-accent-danger">
                  <Ghost className="h-6 w-6 animate-bounce" />
                  <span className="text-xs font-black uppercase tracking-wider">¡El Fantasma de la B!</span>
                </div>
                <p className="text-xs text-red-300 font-semibold max-w-[200px]">
                  Peligro inminente de descenso directo al Torneo BetPlay.
                </p>
              </motion.div>
            ) : isSafe ? (
              <motion.div
                key="safe"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-1.5"
              >
                <div className="flex items-center justify-center gap-1.5 text-accent-pitch">
                  <Sparkles className="h-6 w-6" />
                  <span className="text-xs font-black uppercase tracking-wider">¡Permanencia Asegurada!</span>
                </div>
                <p className="text-xs text-emerald-300 font-semibold max-w-[200px]">
                  El club supera con tranquilidad el umbral del descenso.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="warning"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-1.5"
              >
                <div className="flex items-center justify-center gap-1.5 text-accent-gold">
                  <AlertTriangle className="h-6 w-6" />
                  <span className="text-xs font-black uppercase tracking-wider">Zona de Alerta</span>
                </div>
                <p className="text-xs text-amber-200 font-semibold max-w-[200px]">
                  Necesita sumar al menos 7 puntos más para respirar aliviado.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Botones Interactivos para las 5 Fechas Simuladas */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-gray-400">
          <span className="uppercase tracking-wider">Simula los Próximos 5 Partidos:</span>
          <span className="text-gray-300 font-semibold">
            {simulatedPlayed} de 5 fechas jugadas (+{simulatedPoints} pts)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {simulatedMatches.map((state, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-card-border bg-main/80 p-3 flex flex-col items-center justify-between gap-2.5 shadow-md"
            >
              <span className="text-[11px] font-extrabold uppercase text-gray-400">
                Fecha {10 + idx + 1}
              </span>

              {/* Botones de Victoria / Empate / Derrota */}
              <div className="grid grid-cols-3 gap-1.5 w-full">
                <button
                  onClick={() => handleSimulateMatch(idx, 'W')}
                  className={cn(
                    'py-1.5 rounded-lg text-xs font-black transition-all border',
                    state === 'W'
                      ? 'bg-accent-pitch text-slate-950 border-emerald-400 shadow-md scale-105'
                      : 'bg-slate-800 text-gray-400 border-slate-700 hover:text-white hover:bg-slate-700'
                  )}
                  title="Victoria (+3 pts)"
                >
                  +3
                </button>
                <button
                  onClick={() => handleSimulateMatch(idx, 'D')}
                  className={cn(
                    'py-1.5 rounded-lg text-xs font-black transition-all border',
                    state === 'D'
                      ? 'bg-slate-300 text-slate-950 border-white shadow-md scale-105'
                      : 'bg-slate-800 text-gray-400 border-slate-700 hover:text-white hover:bg-slate-700'
                  )}
                  title="Empate (+1 pt)"
                >
                  +1
                </button>
                <button
                  onClick={() => handleSimulateMatch(idx, 'L')}
                  className={cn(
                    'py-1.5 rounded-lg text-xs font-black transition-all border',
                    state === 'L'
                      ? 'bg-accent-danger text-white border-red-400 shadow-md scale-105'
                      : 'bg-slate-800 text-gray-400 border-slate-700 hover:text-white hover:bg-slate-700'
                  )}
                  title="Derrota (+0 pts)"
                >
                  +0
                </button>
              </div>

              <span className="text-[10px] font-bold text-gray-400">
                {state === 'W' ? 'Victoria' : state === 'D' ? 'Empate' : state === 'L' ? 'Derrota' : 'Por jugar'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
