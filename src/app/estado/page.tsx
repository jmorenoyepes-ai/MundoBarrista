'use client';

// ============================================
// MundoBarrista — Monitor de Arquitectura Híbrida & Caché
// Ruta: /estado
// ============================================

import { useState, useEffect, useCallback } from 'react';
import { Activity, Database, Server, Zap, Trash2, Play, CheckCircle2, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface HealthResponse {
  timestamp: string;
  service: {
    mode: string;
    useMockData: boolean;
    apiFootballConfigured: boolean;
    leagueId: number;
  };
  redis: {
    connected: boolean;
    status: string;
    latencyMs: number | null;
    metrics: {
      hits: number;
      misses: number;
      fallbacks: number;
      lastOperationAt: string | null;
    };
    cachedKeys: Array<{ key: string; ttl: number }>;
    config: {
      ttlLiveSeconds: number;
      ttlStaticSeconds: number;
    };
  };
}

interface BenchmarkStep {
  status: string;
  durationMs: number;
  ttlSeconds: number;
  items: number;
}

interface BenchmarkResponse {
  benchmarks: {
    matches: { firstCall: BenchmarkStep; secondCall: BenchmarkStep };
    standings: { firstCall: BenchmarkStep; secondCall: BenchmarkStep };
  };
}

export default function EstadoPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [benchmark, setBenchmark] = useState<BenchmarkResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);

  const fetchHealth = useCallback(async () => {
    try {
      const res = await fetch('/api/health');
      const json = await res.json();
      if (json.success) {
        setHealth(json);
      }
    } catch (err) {
      console.error('Error cargando estado:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth();
  }, [fetchHealth]);

  const runCacheTest = async () => {
    setTesting(true);
    try {
      const res = await fetch('/api/health', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'test-cache' }),
      });
      const json = await res.json();
      if (json.success) {
        setBenchmark(json);
        await fetchHealth();
      }
    } catch (err) {
      console.error('Error probando caché:', err);
    } finally {
      setTesting(false);
    }
  };

  const clearCache = async () => {
    setTesting(true);
    try {
      await fetch('/api/health', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'clear-cache' }),
      });
      setBenchmark(null);
      await fetchHealth();
    } finally {
      setTesting(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Cabecera */}
      <div className="relative overflow-hidden rounded-3xl border border-card-border bg-gradient-to-r from-card via-[#122238] to-card p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-pitch/15 px-3 py-1 text-xs font-black uppercase tracking-wider text-accent-pitch border border-accent-pitch/30 mb-2">
              <Activity className="h-3.5 w-3.5" />
              Diagnóstico Sprint 5
            </span>
            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Monitor Híbrido & Caché Redis
            </h1>
            <p className="mt-1 text-sm text-gray-300 max-w-2xl">
              Inspecciona en tiempo real el adaptador de API-Football (Liga ID 239), la telemetría de Redis y ejecuta pruebas de latencia HIT vs MISS.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={runCacheTest}
              disabled={testing}
              className="flex items-center gap-2 rounded-xl bg-accent-pitch px-4 py-2.5 text-xs font-black text-slate-950 shadow-lg hover:bg-emerald-400 transition-all disabled:opacity-50"
            >
              <Play className="h-4 w-4" />
              <span>{testing ? 'Probando...' : 'Probar Caché en Vivo'}</span>
            </button>
            <button
              onClick={clearCache}
              disabled={testing}
              className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-3.5 py-2.5 text-xs font-bold text-gray-300 border border-slate-700 hover:text-white hover:bg-slate-700 transition-all disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              <span>Limpiar</span>
            </button>
          </div>
        </div>
      </div>

      {loading || !health ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 rounded-2xl border border-card-border bg-card/40 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* Tarjetas de Estado */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Proveedor de Datos */}
            <div className="rounded-2xl border border-card-border bg-card p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-gray-400">Proveedor Activo</span>
                <Server className="h-4 w-4 text-accent-gold" />
              </div>
              <div className="text-2xl font-black text-white">
                {health.service.useMockData ? 'Mock Provider' : 'API-Football v3'}
              </div>
              <div className="text-xs text-gray-400 space-y-1">
                <p>
                  <code className="text-accent-pitch">USE_MOCK_DATA</code>:{' '}
                  <strong className="text-white">{String(health.service.useMockData)}</strong>
                </p>
                <p>
                  API Key:{' '}
                  <strong className={health.service.apiFootballConfigured ? 'text-emerald-400' : 'text-amber-400'}>
                    {health.service.apiFootballConfigured ? 'Configurada' : 'Fallback seguro'}
                  </strong>
                </p>
                <p>Liga BetPlay ID: <strong className="text-white">{health.service.leagueId}</strong></p>
              </div>
            </div>

            {/* Estado Redis */}
            <div className="rounded-2xl border border-card-border bg-card p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-gray-400">Caché Redis 7</span>
                <Database className="h-4 w-4 text-accent-pitch" />
              </div>
              <div className="flex items-center gap-2">
                {health.redis.connected ? (
                  <>
                    <CheckCircle2 className="h-6 w-6 text-accent-pitch" />
                    <span className="text-2xl font-black text-accent-pitch">Conectado</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-6 w-6 text-accent-gold" />
                    <span className="text-2xl font-black text-accent-gold">Modo Fallback</span>
                  </>
                )}
              </div>
              <div className="text-xs text-gray-400 space-y-1">
                <p>
                  Latencia PING:{' '}
                  <strong className="text-white">
                    {health.redis.latencyMs !== null ? `${health.redis.latencyMs} ms` : 'Sin demora (Bypass)'}
                  </strong>
                </p>
                <p>
                  TTL Live: <strong className="text-white">{health.redis.config.ttlLiveSeconds}s</strong> • Static:{' '}
                  <strong className="text-white">{health.redis.config.ttlStaticSeconds}s</strong>
                </p>
              </div>
            </div>

            {/* Telemetría Hits / Misses */}
            <div className="rounded-2xl border border-card-border bg-card p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-gray-400">Métricas Acumuladas</span>
                <Zap className="h-4 w-4 text-accent-pitch" />
              </div>
              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div className="rounded-xl bg-main/70 p-2 border border-card-border">
                  <span className="text-xl font-black text-accent-pitch">{health.redis.metrics.hits}</span>
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Hits</p>
                </div>
                <div className="rounded-xl bg-main/70 p-2 border border-card-border">
                  <span className="text-xl font-black text-accent-gold">{health.redis.metrics.misses}</span>
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Misses</p>
                </div>
                <div className="rounded-xl bg-main/70 p-2 border border-card-border">
                  <span className="text-xl font-black text-gray-300">{health.redis.metrics.fallbacks}</span>
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Bypass</p>
                </div>
              </div>
            </div>
          </div>

          {/* Resultados de Prueba de Caché en Vivo */}
          {benchmark && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl border border-emerald-500/30 bg-card p-6 shadow-2xl space-y-4"
            >
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <Zap className="h-5 w-5 text-accent-pitch" />
                <span>Resultados de Prueba en Vivo (1ra llamada vs 2da llamada)</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { title: 'Partidos Jornada 10 (TTL 120s)', data: benchmark.benchmarks.matches },
                  { title: 'Tabla de Posiciones (TTL 6h)', data: benchmark.benchmarks.standings },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl bg-main/70 border border-card-border p-4 space-y-3"
                  >
                    <h3 className="text-sm font-extrabold text-white">{item.title}</h3>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="rounded-xl bg-card p-3 border border-card-border">
                        <span className="text-[10px] uppercase font-bold text-gray-400 block">
                          1ra Llamada
                        </span>
                        <span className="text-base font-black text-accent-gold">
                          {item.data.firstCall.status}
                        </span>
                        <p className="text-gray-300 mt-0.5">
                          {item.data.firstCall.durationMs} ms ({item.data.firstCall.items} items)
                        </p>
                      </div>
                      <div className="rounded-xl bg-card p-3 border border-emerald-500/30">
                        <span className="text-[10px] uppercase font-bold text-gray-400 block">
                          2da Llamada
                        </span>
                        <span className="text-base font-black text-accent-pitch">
                          {item.data.secondCall.status}
                        </span>
                        <p className="text-gray-300 mt-0.5">
                          {item.data.secondCall.durationMs} ms ({item.data.secondCall.items} items)
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Claves Activas en Redis */}
          <div className="rounded-2xl border border-card-border bg-card p-6 shadow-xl space-y-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-gray-300">
              Claves Cacheadas en Redis ({health.redis.cachedKeys.length})
            </h3>
            {health.redis.cachedKeys.length === 0 ? (
              <p className="text-xs text-gray-500">
                {health.redis.connected
                  ? 'No hay claves cacheadas actualmente. Navega por Partidos o Tablas, o presiona "Probar Caché en Vivo".'
                  : 'Redis no está corriendo en localhost:6379. El sistema opera en modo fallback seguro sin errores.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {health.redis.cachedKeys.map((k) => (
                  <div
                    key={k.key}
                    className={cn(
                      'flex items-center justify-between rounded-xl bg-main/60 px-3 py-2 border border-card-border text-xs'
                    )}
                  >
                    <code className="text-emerald-300 font-semibold truncate">{k.key}</code>
                    <span className="text-gray-400 font-bold flex-shrink-0 ml-2">
                      TTL: {k.ttl}s
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </main>
  );
}
