'use client';

// ============================================
// MundoBarrista — Tabla de Posiciones Innovadora
// Con "Radar del Número Mágico" (31 pts) y Grupos Cuadrangulares
// ============================================

import { useState } from 'react';
import { StandingItem } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Users, Mountain, Trophy, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StandingsTableProps {
  standings: StandingItem[];
}

export function StandingsTable({ standings }: StandingsTableProps) {
  const [viewMode, setViewMode] = useState<'TABLE' | 'CUADRANGULARES'>('TABLE');
  const [expandedTeamId, setExpandedTeamId] = useState<number | null>(null);

  const MAGIC_NUMBER = 31; // Puntos estimados para asegurar cuadrangulares

  // Siembra de Cuadrangulares Semifinales (Puestos 1 al 8)
  const top8 = standings.slice(0, 8);
  const grupoA = [top8[0], top8[2], top8[4], top8[6]].filter(Boolean); // 1, 3, 5, 7
  const grupoB = [top8[1], top8[3], top8[5], top8[7]].filter(Boolean); // 2, 4, 6, 8

  return (
    <div className="space-y-6">
      {/* Selector de Modo de Visualización */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-card/80 p-4 rounded-2xl border border-card-border">
        <div>
          <h3 className="text-lg font-black text-white flex items-center gap-2">
            <span className="text-accent-pitch">⚽</span>
            <span>Todos contra Todos — Liga BetPlay</span>
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Los 8 primeros clasifican a Cuadrangulares Semifinales.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-main p-1 rounded-xl border border-card-border">
          <button
            onClick={() => setViewMode('TABLE')}
            className={cn(
              'px-4 py-2 rounded-lg text-xs font-bold transition-all',
              viewMode === 'TABLE'
                ? 'bg-accent-pitch text-slate-950 shadow-md font-extrabold'
                : 'text-gray-300 hover:text-white'
            )}
          >
            Tabla General
          </button>
          <button
            onClick={() => setViewMode('CUADRANGULARES')}
            className={cn(
              'px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5',
              viewMode === 'CUADRANGULARES'
                ? 'bg-accent-gold text-slate-950 shadow-md font-extrabold'
                : 'text-gray-300 hover:text-white'
            )}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Simulador Cuadrangulares</span>
          </button>
        </div>
      </div>

      {viewMode === 'TABLE' ? (
        <div className="rounded-3xl border border-card-border bg-card p-4 sm:p-6 shadow-2xl space-y-4 overflow-hidden">
          {/* Banner de Radar de Número Mágico */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-main/70 p-3 rounded-2xl border border-card-border text-xs">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent-gold" />
              <span className="text-gray-300">
                Número mágico histórico de clasificación:{' '}
                <strong className="text-accent-gold font-extrabold">31 Puntos</strong>
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-accent-pitch" />
                Puesto 1 a 8: Cuadrangulares
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-card-border text-gray-400 font-extrabold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-2">Pos</th>
                  <th className="py-3 px-3">Equipo</th>
                  <th className="py-3 px-2 text-center">PJ</th>
                  <th className="py-3 px-2 text-center">PG</th>
                  <th className="py-3 px-2 text-center">PE</th>
                  <th className="py-3 px-2 text-center">PP</th>
                  <th className="py-3 px-2 text-center">DG</th>
                  <th className="py-3 px-3 text-center text-accent-gold">PTS</th>
                  <th className="py-3 px-4 text-center">Camino al 31</th>
                  <th className="py-3 px-3 text-center">Racha</th>
                  <th className="py-3 px-2 text-center">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-card-border/60">
                {standings.map((row) => {
                  const progressPct = Math.min(100, Math.round((row.points / MAGIC_NUMBER) * 100));
                  const isExpanded = expandedTeamId === row.team.id;

                  return (
                    <motion.tr
                      key={row.position}
                      className={cn(
                        'hover:bg-slate-800/40 transition-colors group cursor-pointer',
                        row.isQualificationZone && 'bg-emerald-950/15'
                      )}
                      onClick={() => setExpandedTeamId(isExpanded ? null : row.team.id)}
                    >
                      <td className="py-3.5 px-2 font-black">
                        <span
                          className={cn(
                            'flex h-6 w-6 items-center justify-center rounded-lg text-[11px] shadow',
                            row.isQualificationZone
                              ? 'bg-accent-pitch text-slate-950 font-black'
                              : 'text-gray-400 bg-slate-800/60'
                          )}
                        >
                          {row.position}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-3 w-3 rounded-full flex-shrink-0 shadow"
                            style={{ backgroundColor: row.team.primaryColor }}
                          />
                          <div>
                            <span className="font-extrabold text-sm text-white block group-hover:text-accent-pitch transition-colors">
                              {row.team.name}
                            </span>
                            <span className="text-[10px] text-gray-400 flex items-center gap-1">
                              <Mountain className="h-2.5 w-2.5 text-accent-gold" />
                              {row.team.altitude} msnm • {row.team.city}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-2 text-center text-gray-300 font-bold">{row.played}</td>
                      <td className="py-3.5 px-2 text-center text-gray-300">{row.won}</td>
                      <td className="py-3.5 px-2 text-center text-gray-300">{row.drawn}</td>
                      <td className="py-3.5 px-2 text-center text-gray-300">{row.lost}</td>
                      <td className="py-3.5 px-2 text-center font-bold text-gray-200">
                        {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                      </td>
                      <td className="py-3.5 px-3 text-center text-base font-black text-accent-gold">
                        {row.points}
                      </td>

                      {/* Progreso hacia el número mágico (31 pts) */}
                      <td className="py-3.5 px-4 min-w-[130px]">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] font-bold text-gray-400">
                            <span>{progressPct}%</span>
                            <span className="text-gray-300">
                              {Math.max(0, MAGIC_NUMBER - row.points)} pts faltan
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${progressPct}%`,
                                backgroundColor:
                                  progressPct >= 70
                                    ? '#10B981'
                                    : progressPct >= 45
                                    ? '#FACC15'
                                    : '#EF4444',
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Racha últimos 5 */}
                      <td className="py-3.5 px-3">
                        <div className="flex justify-center gap-1">
                          {row.lastFive.map((res, i) => (
                            <span
                              key={i}
                              className={cn(
                                'h-5 w-5 rounded-md flex items-center justify-center text-[10px] font-black shadow-sm',
                                res === 'W' && 'bg-accent-pitch text-slate-950',
                                res === 'D' && 'bg-slate-700 text-gray-200',
                                res === 'L' && 'bg-accent-danger text-white'
                              )}
                            >
                              {res}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="py-3.5 px-2 text-center text-gray-400">
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4 mx-auto text-accent-pitch" />
                        ) : (
                          <ChevronDown className="h-4 w-4 mx-auto" />
                        )}
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Vista Cuadrangulares Semifinales Proyectados (Grupo A y B) */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Grupo A */}
          <div className="rounded-3xl border border-card-border bg-card p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-card-border pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-accent-pitch text-slate-950 font-black text-xs">
                  A
                </span>
                <h4 className="font-black text-base text-white">Grupo A (Proyectado)</h4>
              </div>
              <span className="text-[11px] font-bold text-accent-pitch uppercase">
                Cabeza de serie: {grupoA[0]?.team.shortName}
              </span>
            </div>

            <div className="space-y-2">
              {grupoA.map((item, idx) => (
                <div
                  key={item.team.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-main/60 border border-card-border/60"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-black text-xs text-gray-400">#{item.position}</span>
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.team.primaryColor }}
                    />
                    <span className="font-bold text-sm text-white">{item.team.name}</span>
                  </div>
                  <span className="font-black text-accent-gold text-sm">{item.points} pts</span>
                </div>
              ))}
            </div>
          </div>

          {/* Grupo B */}
          <div className="rounded-3xl border border-card-border bg-card p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-card-border pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-accent-gold text-slate-950 font-black text-xs">
                  B
                </span>
                <h4 className="font-black text-base text-white">Grupo B (Proyectado)</h4>
              </div>
              <span className="text-[11px] font-bold text-accent-gold uppercase">
                Cabeza de serie: {grupoB[0]?.team.shortName}
              </span>
            </div>

            <div className="space-y-2">
              {grupoB.map((item, idx) => (
                <div
                  key={item.team.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-main/60 border border-card-border/60"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-black text-xs text-gray-400">#{item.position}</span>
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.team.primaryColor }}
                    />
                    <span className="font-bold text-sm text-white">{item.team.name}</span>
                  </div>
                  <span className="font-black text-accent-gold text-sm">{item.points} pts</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
