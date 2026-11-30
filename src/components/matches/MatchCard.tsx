'use client';

// ============================================
// MundoBarrista — Tarjeta de Partido con Efectos 3D
// Contexto Geográfico Colombiano (Estadio, Ciudad, Altitud msnm)
// + Canal de TV oficial + Estados EN VIVO, FINAL, PROGRAMADO
// ============================================

import Link from 'next/link';
import { Match } from '@/types';
import { Mountain, MapPin, Tv, ChevronRight, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface MatchCardProps {
  match: Match;
}

export function MatchCard({ match }: MatchCardProps) {
  const isLive = match.status === 'LIVE' || match.status === 'HALFTIME';
  const isFinished = match.status === 'FINISHED';

  // Formato de hora Colombia
  const matchTime = new Date(match.dateTime).toLocaleTimeString('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={cn(
        'group relative overflow-hidden rounded-3xl border transition-all duration-300 shadow-xl',
        isLive
          ? 'border-emerald-500/50 bg-gradient-to-b from-card via-[#11241f] to-card shadow-emerald-950/40 ring-1 ring-emerald-500/30'
          : 'border-card-border/80 bg-card/90 hover:border-slate-500 hover:shadow-2xl'
      )}
    >
      {/* Barra superior: Contexto Geográfico Colombiano y TV */}
      <div className="flex items-center justify-between border-b border-card-border/60 bg-main/50 px-4 py-2.5 text-[11px] text-gray-400">
        <div className="flex items-center gap-2 truncate">
          <span className="flex items-center gap-1.5 truncate font-semibold text-gray-200">
            <MapPin className="h-3 w-3 text-accent-gold flex-shrink-0" />
            <span className="truncate">{match.stadium}</span>
            <span className="text-gray-500">•</span>
            <span>{match.city}</span>
          </span>
          <span className="hidden sm:inline-flex items-center gap-0.5 rounded-full bg-slate-800/90 px-2 py-0.5 text-[10px] text-emerald-400 font-extrabold border border-emerald-900/50">
            <Mountain className="h-2.5 w-2.5" />
            {match.altitude} msnm
          </span>
        </div>

        {/* Canal de Transmisión Oficial */}
        {match.tvChannel && (
          <div className="flex items-center gap-1.5 rounded-lg bg-slate-800/90 px-2.5 py-0.5 text-[10px] font-black text-gray-200 border border-slate-700/80 flex-shrink-0">
            <Tv className="h-2.5 w-2.5 text-accent-gold" />
            <span>{match.tvChannel}</span>
          </div>
        )}
      </div>

      {/* Contenido Principal: Equipos y Marcador */}
      <div className="p-5 sm:p-6">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          {/* Equipo Local */}
          <div className="flex items-center gap-3 justify-end text-right">
            <div>
              <p className="font-black text-sm sm:text-base text-white tracking-tight group-hover:text-accent-pitch transition-colors">
                {match.homeTeam.name}
              </p>
              <p className="text-[11px] font-bold text-gray-400">
                {match.homeTeam.shortName}
              </p>
            </div>
            <div
              className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl font-black text-sm text-white shadow-xl border-2 border-white/20 transition-transform group-hover:scale-105"
              style={{ backgroundColor: match.homeTeam.primaryColor }}
            >
              {match.homeTeam.shortName}
            </div>
          </div>

          {/* Marcador / Estado Central */}
          <div className="flex flex-col items-center justify-center min-w-[95px] px-2">
            {isLive ? (
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-black text-accent-pitch border border-emerald-500/40 animate-pulse">
                  <span className="h-2 w-2 rounded-full bg-accent-pitch" />
                  <span>{match.minute}&apos; EN VIVO</span>
                </div>
                <div className="mt-1 flex items-center gap-2 text-2xl sm:text-3xl font-black text-white tracking-wider">
                  <span>{match.homeScore}</span>
                  <span className="text-gray-500">:</span>
                  <span>{match.awayScore}</span>
                </div>
              </div>
            ) : isFinished ? (
              <div className="flex flex-col items-center">
                <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-gray-300 border border-slate-700">
                  Final
                </span>
                <div className="mt-1 flex items-center gap-2 text-2xl sm:text-3xl font-black text-gray-200 tracking-wider">
                  <span>{match.homeScore}</span>
                  <span className="text-gray-500">:</span>
                  <span>{match.awayScore}</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center text-center">
                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-gray-200 border border-slate-700">
                  {matchTime}
                </span>
                <span className="mt-1 text-[10px] font-black uppercase tracking-wider text-accent-gold">
                  Programado
                </span>
              </div>
            )}
          </div>

          {/* Equipo Visitante */}
          <div className="flex items-center gap-3 justify-start text-left">
            <div
              className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl font-black text-sm text-white shadow-xl border-2 border-white/20 transition-transform group-hover:scale-105"
              style={{ backgroundColor: match.awayTeam.primaryColor }}
            >
              {match.awayTeam.shortName}
            </div>
            <div>
              <p className="font-black text-sm sm:text-base text-white tracking-tight group-hover:text-accent-pitch transition-colors">
                {match.awayTeam.name}
              </p>
              <p className="text-[11px] font-bold text-gray-400">
                {match.awayTeam.shortName}
              </p>
            </div>
          </div>
        </div>

        {/* Footer con enlace interactivo al Match Center */}
        <div className="mt-4 pt-3.5 border-t border-card-border/60 flex items-center justify-between text-xs">
          <div className="text-[11px] text-gray-400">
            {match.referee && (
              <span>Árbitro: <strong className="text-gray-200 font-semibold">{match.referee}</strong></span>
            )}
          </div>
          <Link
            href={`/partido/${match.id}`}
            className="flex items-center gap-1.5 font-extrabold text-accent-pitch hover:text-emerald-300 transition-colors group/link bg-emerald-950/40 px-3 py-1.5 rounded-xl border border-emerald-900/40"
          >
            <span>Ver Match Center</span>
            <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-1" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
