// ============================================
// MundoBarrista — Route Handler: /api/health
// Telemetría de Arquitectura Híbrida, Redis y Pruebas de Caché
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { footballService } from '@/lib/football-service';
import { clearFootballCache, getRedisHealth } from '@/lib/redis';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [redisHealth, serviceInfo] = await Promise.all([
      getRedisHealth(),
      Promise.resolve(footballService.getServiceInfo()),
    ]);

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      service: serviceInfo,
      redis: redisHealth,
    });
  } catch (error) {
    console.error('Error en GET /api/health:', error);
    return NextResponse.json(
      { success: false, error: 'Error consultando estado del sistema' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const action = body?.action || 'test-cache';

    if (action === 'clear-cache') {
      const result = await clearFootballCache();
      return NextResponse.json({
        success: true,
        action: 'clear-cache',
        clearedKeys: result.cleared,
      });
    }

    // Acción 'test-cache': Limpia el caché, ejecuta 1era lectura (MISS/BYPASS) y 2da lectura (HIT)
    await clearFootballCache();

    const firstMatches = await footballService.getMatchesWithMeta({ matchday: 10 });
    const secondMatches = await footballService.getMatchesWithMeta({ matchday: 10 });

    const firstStandings = await footballService.getStandingsWithMeta();
    const secondStandings = await footballService.getStandingsWithMeta();

    const redisHealth = await getRedisHealth();

    return NextResponse.json({
      success: true,
      action: 'test-cache',
      benchmarks: {
        matches: {
          firstCall: {
            status: firstMatches.cacheStatus,
            durationMs: firstMatches.durationMs,
            ttlSeconds: firstMatches.ttlSeconds,
            items: firstMatches.data.length,
          },
          secondCall: {
            status: secondMatches.cacheStatus,
            durationMs: secondMatches.durationMs,
            ttlSeconds: secondMatches.ttlSeconds,
            items: secondMatches.data.length,
          },
        },
        standings: {
          firstCall: {
            status: firstStandings.cacheStatus,
            durationMs: firstStandings.durationMs,
            ttlSeconds: firstStandings.ttlSeconds,
            items: firstStandings.data.length,
          },
          secondCall: {
            status: secondStandings.cacheStatus,
            durationMs: secondStandings.durationMs,
            ttlSeconds: secondStandings.ttlSeconds,
            items: secondStandings.data.length,
          },
        },
      },
      redis: redisHealth,
    });
  } catch (error) {
    console.error('Error en POST /api/health:', error);
    return NextResponse.json(
      { success: false, error: 'Error ejecutando prueba de caché' },
      { status: 500 }
    );
  }
}
