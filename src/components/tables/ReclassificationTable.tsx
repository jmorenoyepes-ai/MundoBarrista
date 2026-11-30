'use client';

// ============================================
// MundoBarrista — Pasaporte Continental: Tabla de Reclasificación
// Acumulado anual con cupos a Copa Libertadores y Sudamericana
// ============================================

import { useState } from 'react';
import { ReclassificationItem } from '@/types';
import { Trophy, Globe, Flame, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface ReclassificationTableProps {
  reclassification: ReclassificationItem[];
}

export function ReclassificationTable({
  reclassification,
}: ReclassificationTableProps) {
  const [cupFilter, setCupFilter] = useState<'ALL' | 'LIBERTADORES' | 'SUDAMERICANA'>('ALL');

  const filteredData = reclassification.filter((row) => {
    if (cupFilter === 'ALL') return true;
    return row.internationalCup === cupFilter;
  });

  const libertadoresCount = reclassification.filter((r) => r.internationalCup === 'LIBERTADORES').length;
  const sudamericanaCount = reclassification.filter((r) => r.internationalCup === 'SUDAMERICANA').length;

  return (
    <div className="space-y-6">
      {/* Banner de Copas Internacionales */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card Copa Libertadores */}
        <div className="rounded-3xl border border-blue-500/30 bg-gradient-to-br from-card via-[#0e1d35] to-card p-6 shadow-xl relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <span className="flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-black uppercase text-blue-300 border border-blue-500/30">
              <Trophy className="h-3.5 w-3.5 text-accent-gold" />
              Copa CONMEBOL Libertadores
            </span>
            <span className="text-xs font-extrabold text-blue-400">
              {libertadoresCount} cupos activos
            </span>
          </div>
          <h4 className="text-xl font-black text-white">Gloria Eterna</h4>
          <p className="text-xs text-gray-300 mt-1">
            Los mejores puntajes acumulados del año acceden al torneo de clubes más prestigioso del continente.
          </p>
          <div className="mt-4 flex items-center gap-2">
            {reclassification
              .filter((r) => r.internationalCup === 'LIBERTADORES')
              .map((r) => (
                <span
                  key={r.team.id}
                  className="rounded-lg bg-blue-950/70 border border-blue-800/60 px-2.5 py-1 text-xs font-bold text-white shadow"
                >
                  {r.team.shortName} ({r.points} pts)
                </span>
              ))}
          </div>
        </div>

        {/* Card Copa Sudamericana */}
        <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-card via-[#0c271e] to-card p-6 shadow-xl relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-black uppercase text-emerald-300 border border-emerald-500/30">
              <Globe className="h-3.5 w-3.5 text-accent-pitch" />
              Copa CONMEBOL Sudamericana
            </span>
            <span className="text-xs font-extrabold text-emerald-400">
              {sudamericanaCount} cupos activos
            </span>
          </div>
          <h4 className="text-xl font-black text-white">La Gran Conquista</h4>
          <p className="text-xs text-gray-300 mt-1">
            Cupos para los siguientes clubes en la tabla acumulada anual de Dimayor.
          </p>
          <div className="mt-4 flex items-center gap-2 flex-wrap">
            {reclassification
              .filter((r) => r.internationalCup === 'SUDAMERICANA')
              .map((r) => (
                <span
                  key={r.team.id}
                  className="rounded-lg bg-emerald-950/70 border border-emerald-800/60 px-2.5 py-1 text-xs font-bold text-white shadow"
                >
                  {r.team.shortName} ({r.points} pts)
                </span>
              ))}
          </div>
        </div>
      </div>

      {/* Tabla de Reclasificación */}
      <div className="rounded-3xl border border-card-border bg-card p-4 sm:p-6 shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-card-border pb-4">
          <div>
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <Trophy className="h-5 w-5 text-accent-gold" />
              <span>Tabla de Reclasificación Completa</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Suma de puntos de las fases regulares y cuadrangulares del año calendario.
            </p>
          </div>

          {/* Filtros de Torneo */}
          <div className="flex items-center gap-1.5 bg-main p-1.5 rounded-xl border border-card-border">
            <button
              onClick={() => setCupFilter('ALL')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-bold transition-all',
                cupFilter === 'ALL'
                  ? 'bg-accent-pitch text-slate-950 font-extrabold shadow'
                  : 'text-gray-300 hover:text-white'
              )}
            >
              Todos ({reclassification.length})
            </button>
            <button
              onClick={() => setCupFilter('LIBERTADORES')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-bold transition-all',
                cupFilter === 'LIBERTADORES'
                  ? 'bg-blue-600 text-white font-extrabold shadow'
                  : 'text-gray-300 hover:text-white'
              )}
            >
              Libertadores ({libertadoresCount})
            </button>
            <button
              onClick={() => setCupFilter('SUDAMERICANA')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-bold transition-all',
                cupFilter === 'SUDAMERICANA'
                  ? 'bg-emerald-600 text-white font-extrabold shadow'
                  : 'text-gray-300 hover:text-white'
              )}
            >
              Sudamericana ({sudamericanaCount})
            </button>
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
                <th className="py-3 px-2 text-center">GF</th>
                <th className="py-3 px-2 text-center">GC</th>
                <th className="py-3 px-2 text-center">DG</th>
                <th className="py-3 px-3 text-center text-accent-gold">PTS</th>
                <th className="py-3 px-3 text-center">Clasificación Continental</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-card-border/60">
              {filteredData.map((row) => (
                <tr
                  key={row.position}
                  className={cn(
                    'hover:bg-slate-800/40 transition-colors',
                    row.internationalCup === 'LIBERTADORES' && 'bg-blue-950/15',
                    row.internationalCup === 'SUDAMERICANA' && 'bg-emerald-950/15'
                  )}
                >
                  <td className="py-3.5 px-2 font-black">
                    <span
                      className={cn(
                        'flex h-6 w-6 items-center justify-center rounded-lg text-[11px] font-black',
                        row.internationalCup === 'LIBERTADORES'
                          ? 'bg-blue-600 text-white shadow'
                          : row.internationalCup === 'SUDAMERICANA'
                          ? 'bg-accent-pitch text-slate-950 shadow'
                          : 'text-gray-400 bg-slate-800'
                      )}
                    >
                      {row.position}
                    </span>
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: row.team.primaryColor }}
                      />
                      <span className="font-extrabold text-white text-sm">
                        {row.team.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-2 text-center text-gray-300 font-bold">{row.played}</td>
                  <td className="py-3.5 px-2 text-center text-gray-300">{row.won}</td>
                  <td className="py-3.5 px-2 text-center text-gray-300">{row.drawn}</td>
                  <td className="py-3.5 px-2 text-center text-gray-300">{row.lost}</td>
                  <td className="py-3.5 px-2 text-center text-gray-400">{row.goalsFor}</td>
                  <td className="py-3.5 px-2 text-center text-gray-400">{row.goalsAgainst}</td>
                  <td className="py-3.5 px-2 text-center font-bold text-gray-200">
                    {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                  </td>
                  <td className="py-3.5 px-3 text-center text-base font-black text-accent-gold">
                    {row.points}
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    {row.internationalCup === 'LIBERTADORES' && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-[11px] font-black text-blue-300 border border-blue-500/40">
                        <Trophy className="h-3 w-3 text-accent-gold" />
                        Copa Libertadores
                      </span>
                    )}
                    {row.internationalCup === 'SUDAMERICANA' && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-black text-emerald-300 border border-emerald-500/40">
                        <Globe className="h-3 w-3 text-accent-pitch" />
                        Copa Sudamericana
                      </span>
                    )}
                    {row.internationalCup === 'NONE' && (
                      <span className="text-gray-500 text-xs font-semibold">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
